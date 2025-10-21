import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { ShipPlacementService } from './ship-placement.service';
import {
  GameState,
  PlayerState,
  AttackRequest,
  AttackResult,
  ShipMoveRequest,
  Coord,
  Ship,
  coordEquals,
  coordIncludes,
  isShipFullyDamaged,
  getDamagedCells,
  createEmptyBoard,
  GAME_CONSTANTS,
} from '@battleship/shared';
import { v4 as uuidv4 } from 'uuid';

/**
 * Game Service - Core game logic
 * Reference: GameService.java (505 lines)
 */
@Injectable()
export class GameService {
  private readonly logger = new Logger(GameService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private shipPlacementService: ShipPlacementService,
  ) {}

  /**
   * Initialize game with random ship placement
   * Reference: GameService.java - initializeGame()
   */
  async initializeGame(
    gameId: string,
    roomId: string,
    firstPlayerId: string,
    secondPlayerId: string,
  ): Promise<GameState> {
    const gameState: GameState = {
      gameId,
      roomId,
      turn: 1,
      currentPlayerId: firstPlayerId,
      players: {},
      winnerPlayerId: null,
      stateVersion: 1,
    };

    // Place ships for both players
    const firstPlayerShips = this.shipPlacementService.placeShipsRandomly();
    const secondPlayerShips = this.shipPlacementService.placeShipsRandomly();

    gameState.players[firstPlayerId] = {
      playerId: firstPlayerId,
      board: {
        ...createEmptyBoard(),
        ships: firstPlayerShips,
      },
    };

    gameState.players[secondPlayerId] = {
      playerId: secondPlayerId,
      board: {
        ...createEmptyBoard(),
        ships: secondPlayerShips,
      },
    };

    // Save to Redis and create snapshot
    await this.saveGameState(gameState);
    await this.createSnapshot(gameState);

    this.logger.log(`Game initialized: ${gameId}`);
    return gameState;
  }

  /**
   * Get game state from Redis or MongoDB
   * Reference: GameService.java - getGameState()
   */
  async getGameState(gameId: string): Promise<GameState> {
    const key = `game:${gameId}:state`;

    // Try Redis first
    const cached = await this.redis.getJson<GameState>(key);
    if (cached) {
      this.logger.debug(`Loaded from Redis: ${gameId}`);
      return cached;
    }

    // Load from latest snapshot
    this.logger.debug(`Loading from MongoDB snapshot: ${gameId}`);
    const snapshot = await this.prisma.gameSnapshot.findFirst({
      where: { gameId },
      orderBy: { turn: 'desc' },
    });

    if (!snapshot) {
      throw new BadRequestException(`Game not found: ${gameId}`);
    }

    const state = snapshot.state as unknown as GameState;
    
    // Cache in Redis
    await this.saveGameState(state);
    
    return state;
  }

  /**
   * Save game state to Redis
   * Reference: GameService.java - saveGameState()
   */
  private async saveGameState(state: GameState): Promise<void> {
    const key = `game:${state.gameId}:state`;
    await this.redis.setJson(key, state);
    
    this.logger.debug(`Saved to Redis: ${state.gameId}, turn: ${state.turn}`);
  }

  /**
   * Create periodic snapshot in MongoDB
   * Reference: GameService.java - createSnapshot()
   */
  private async createSnapshot(state: GameState): Promise<void> {
    await this.prisma.gameSnapshot.create({
      data: {
        gameId: state.gameId,
        turn: state.turn,
        state: state as any,
      },
    });

    this.logger.debug(`Created snapshot: ${state.gameId}, turn: ${state.turn}`);
  }

  /**
   * Process attack action
   * Reference: GameService.java - processAttack() (lines 113-220)
   */
  async processAttack(
    gameId: string,
    attackerId: string,
    request: AttackRequest,
  ): Promise<AttackResult> {
    const state = await this.getGameState(gameId);

    // Validate attack
    const validation = this.validateAttack(state, attackerId, request);
    if (!validation.valid) {
      return {
        success: false,
        reason: validation.reason,
      };
    }

    const target = request.target;
    const defenderId = Object.keys(state.players).find((id) => id !== attackerId);
    
    if (!defenderId) {
      throw new BadRequestException('Opponent not found');
    }

    const defender = state.players[defenderId];
    const attacker = state.players[attackerId];

    // Check if hit
    const isHit = this.checkHit(defender.board, target);

    this.logger.log(`============ PROCESSING ATTACK ============`);
    this.logger.log(`Target: (${target.r}, ${target.c}), IsHit: ${isHit}`);
    this.logger.log(`Attacker: ${attackerId}`);

    // Remove from previous records if this is a re-attack
    const wasHit = this.removeCoord(attacker.board.attacksByMeHits, target);
    const wasMiss = this.removeCoord(attacker.board.attacksByMeMisses, target);
    if (wasHit || wasMiss) {
      this.logger.log(`RE-ATTACK! Previous was: ${wasHit ? 'HIT' : 'MISS'}`);
    }

    if (isHit) {
      // Record hit on defender's board (only if not already there)
      if (!coordIncludes(defender.board.hits, target)) {
        defender.board.hits.push(target);
      }
      // Record this attack as a hit in attacker's record
      attacker.board.attacksByMeHits.push(target);

      this.logger.log(`HIT! Added to defender hits and attacker attacksByMeHits`);

      // Mark the hit on the ship itself (record relative position)
      const hitShip = this.markShipHit(defender.board, target);

      // Check if ship is sunk
      let sunkShip: Ship | null = null;
      if (hitShip && isShipFullyDamaged(hitShip)) {
        hitShip.sunk = true;
        sunkShip = hitShip;
        
        // Move sunk ship from active ships to sunkShips list
        defender.board.ships = defender.board.ships.filter((s) => s.id !== hitShip.id);
        defender.board.sunkShips.push(hitShip);
        
        this.logger.log(`Ship SUNK: ${hitShip.kind}`);
        this.logger.log(`Active ships remaining: ${defender.board.ships.length}`);
      }

      // Check for win (all ships sunk)
      const allSunk = defender.board.ships.length === 0;
      if (allSunk) {
        state.winnerPlayerId = attackerId;
        
        // Update game in database
        await this.prisma.game.update({
          where: { id: gameId },
          data: {
            status: 'ENDED',
            winnerPlayerId: attackerId,
            endedAt: new Date(),
          },
        });
      }

      // Save updated state
      await this.saveGameState(state);

      const result: AttackResult = {
        success: true,
        isHit: true,
        target,
      };

      if (sunkShip) {
        result.sunkShip = {
          kind: sunkShip.kind,
          length: sunkShip.cells.length,
        };
      }

      if (allSunk) {
        result.gameEnded = true;
        result.winner = attackerId;
      }

      return result;
    } else {
      // Miss - DO NOT record on defender's board
      // Only record in attacker's record (opponent should not see)
      attacker.board.attacksByMeMisses.push(target);

      this.logger.log(`MISS! Added to attacker attacksByMeMisses only`);

      // Save updated state
      await this.saveGameState(state);

      return {
        success: true,
        isHit: false,
        target,
      };
    }
  }

  /**
   * Process ship move action
   * Reference: GameService.java - processShipMove() (lines 269-326)
   */
  async processShipMove(
    gameId: string,
    playerId: string,
    request: ShipMoveRequest,
  ): Promise<{ success: boolean; ship?: Ship; reason?: string }> {
    const state = await this.getGameState(gameId);

    // Validate move
    const validation = this.validateShipMove(state, playerId, request);
    if (!validation.valid) {
      return {
        success: false,
        reason: validation.reason,
      };
    }

    const player = state.players[playerId];
    const ship = player.board.ships.find((s) => s.id === request.shipId);
    
    if (!ship) {
      return { success: false, reason: 'SHIP_NOT_FOUND' };
    }

    this.logger.log(`============ MOVING SHIP ============`);
    this.logger.log(`Ship: ${ship.kind} (${ship.id})`);
    this.logger.log(`Old cells: ${JSON.stringify(ship.cells)}`);
    this.logger.log(`HitIndices: ${JSON.stringify(ship.hitIndices)}`);

    // Remove old damaged cells from board.hits
    const oldDamagedCells = getDamagedCells(ship);
    for (const cell of oldDamagedCells) {
      this.removeCoord(player.board.hits, cell);
    }
    this.logger.log(`Removed old damaged cells: ${JSON.stringify(oldDamagedCells)}`);

    // Calculate new cells
    const length = ship.cells.length;
    const newCells: Coord[] = [];
    
    for (let i = 0; i < length; i++) {
      if (request.isHorizontal) {
        newCells.push({ r: request.newPosition.r, c: request.newPosition.c + i });
      } else {
        newCells.push({ r: request.newPosition.r + i, c: request.newPosition.c });
      }
    }

    // Update ship cells
    ship.cells = newCells;

    // Add new damaged cells to board.hits (based on preserved hitIndices)
    const newDamagedCells = getDamagedCells(ship);
    player.board.hits.push(...newDamagedCells);
    
    this.logger.log(`New cells: ${JSON.stringify(newCells)}`);
    this.logger.log(`New damaged cells: ${JSON.stringify(newDamagedCells)}`);

    // Save state
    await this.saveGameState(state);

    return {
      success: true,
      ship,
    };
  }

  /**
   * Switch turn to next player
   * Reference: GameService.java - switchTurn() (lines 391-407)
   */
  async switchTurn(state: GameState): Promise<void> {
    const nextPlayerId = Object.keys(state.players).find(
      (id) => id !== state.currentPlayerId,
    );

    if (!nextPlayerId) {
      throw new BadRequestException('Next player not found');
    }

    state.currentPlayerId = nextPlayerId;
    state.turn += 1;
    state.stateVersion += 1;

    await this.saveGameState(state);

    // Create snapshot periodically
    if (state.turn % GAME_CONSTANTS.SNAPSHOT_INTERVAL === 0) {
      await this.createSnapshot(state);
    }

    this.logger.debug(`Switched turn: ${state.turn}, player: ${nextPlayerId}`);
  }

  /**
   * Validate attack request
   * Reference: GameService.java - validateAttack() (lines 222-243)
   */
  private validateAttack(
    state: GameState,
    attackerId: string,
    request: AttackRequest,
  ): { valid: boolean; reason?: string } {
    if (attackerId !== state.currentPlayerId) {
      return { valid: false, reason: 'NOT_YOUR_TURN' };
    }

    if (state.turn !== request.turnNumber) {
      return { valid: false, reason: 'INVALID_TURN_NUMBER' };
    }

    if (state.winnerPlayerId) {
      return { valid: false, reason: 'GAME_ENDED' };
    }

    if (!this.shipPlacementService.isValidCoord(request.target)) {
      return { valid: false, reason: 'OUT_OF_BOUNDS' };
    }

    // Allow re-attacking - no duplicate check
    return { valid: true };
  }

  /**
   * Validate ship move request
   * Reference: GameService.java - validateShipMove() (lines 328-389)
   */
  private validateShipMove(
    state: GameState,
    playerId: string,
    request: ShipMoveRequest,
  ): { valid: boolean; reason?: string } {
    if (playerId !== state.currentPlayerId) {
      return { valid: false, reason: 'NOT_YOUR_TURN' };
    }

    if (state.turn !== request.turnNumber) {
      return { valid: false, reason: 'INVALID_TURN_NUMBER' };
    }

    if (state.winnerPlayerId) {
      return { valid: false, reason: 'GAME_ENDED' };
    }

    const player = state.players[playerId];
    const ship = player.board.ships.find((s) => s.id === request.shipId);

    if (!ship) {
      return { valid: false, reason: 'SHIP_NOT_FOUND' };
    }

    if (ship.sunk) {
      return { valid: false, reason: 'SHIP_ALREADY_SUNK' };
    }

    // Calculate new cells
    const length = ship.cells.length;
    const newCells: Coord[] = [];

    for (let i = 0; i < length; i++) {
      const newCell: Coord = request.isHorizontal
        ? { r: request.newPosition.r, c: request.newPosition.c + i }
        : { r: request.newPosition.r + i, c: request.newPosition.c };

      // Check bounds
      if (!this.shipPlacementService.isValidCoord(newCell)) {
        return { valid: false, reason: 'OUT_OF_BOUNDS' };
      }

      newCells.push(newCell);
    }

    // Check for overlaps with other ships
    for (const otherShip of player.board.ships) {
      if (otherShip.id === ship.id) {
        continue; // Skip self
      }

      for (const otherCell of otherShip.cells) {
        if (newCells.some((c) => coordEquals(c, otherCell))) {
          return { valid: false, reason: 'OVERLAPS_WITH_OTHER_SHIP' };
        }
      }
    }

    return { valid: true };
  }

  /**
   * Check if attack hits any ship
   * Reference: GameService.java - checkHit() (lines 245-248)
   */
  private checkHit(defenderBoard: PlayerState['board'], target: Coord): boolean {
    return defenderBoard.ships.some((ship) => coordIncludes(ship.cells, target));
  }

  /**
   * Mark ship as hit at target position
   * Reference: GameService.java - markShipHit() (lines 250-267)
   */
  private markShipHit(board: PlayerState['board'], target: Coord): Ship | null {
    for (const ship of board.ships) {
      const index = ship.cells.findIndex((cell) => coordEquals(cell, target));
      if (index >= 0) {
        // Record the relative position as damaged
        if (!ship.hitIndices.includes(index)) {
          ship.hitIndices.push(index);
        }
        
        this.logger.debug(
          `Ship ${ship.kind} hit at relative index ${index}, ` +
          `hitIndices: ${JSON.stringify(ship.hitIndices)}, ` +
          `fully damaged: ${isShipFullyDamaged(ship)}`,
        );
        
        return ship;
      }
    }
    return null;
  }

  /**
   * Remove coordinate from array
   */
  private removeCoord(coords: Coord[], target: Coord): boolean {
    const index = coords.findIndex((c) => coordEquals(c, target));
    if (index >= 0) {
      coords.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * Cleanup room after game ends
   */
  async cleanupRoomAfterGame(roomId: string): Promise<void> {
    try {
      // Delete the room from database
      await this.prisma.room.delete({
        where: { id: roomId },
      });
      
      this.logger.log(`Cleaned up room ${roomId} after game ended`);
    } catch (error) {
      this.logger.error(`Failed to cleanup room ${roomId}: ${error.message}`);
    }
  }
}



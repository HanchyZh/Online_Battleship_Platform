import { Injectable, Logger } from '@nestjs/common';
import { GameState, PlayerView, SHIP_LENGTHS } from '@battleship/shared';

/**
 * View Shaping Service
 * Creates player-specific views with fog of war
 * Reference: ViewShapingService.java
 */
@Injectable()
export class ViewShapingService {
  private readonly logger = new Logger(ViewShapingService.name);

  /**
   * Create player-specific view with fog of war
   * Reference: ViewShapingService.java - createPlayerView()
   */
  createPlayerView(gameState: GameState, playerId: string): PlayerView {
    const myState = gameState.players[playerId];
    const opponentId = Object.keys(gameState.players).find((id) => id !== playerId);
    
    if (!opponentId) {
      throw new Error('Opponent not found');
    }

    const opponentState = gameState.players[opponentId];

    this.logger.debug(`Creating view for player: ${playerId}`);
    this.logger.debug(
      `AttacksByMeHits: ${myState.board.attacksByMeHits.length}, ` +
      `AttacksByMeMisses: ${myState.board.attacksByMeMisses.length}`,
    );

    // My board (fully visible)
    const myBoard = {
      ships: myState.board.ships.map((ship) => ({
        id: ship.id,
        kind: ship.kind,
        cells: ship.cells,
        sunk: ship.sunk,
      })),
      hits: myState.board.hits, // Opponent's hits on my ships
      misses: myState.board.misses, // Should be empty
    };

    // Opponent board (fogged - only show what I've attacked)
    const revealed = {
      attacksByMe: {
        hits: myState.board.attacksByMeHits, // Static record
        misses: myState.board.attacksByMeMisses, // Static record
      },
      sunkShips: opponentState.board.sunkShips.map((ship) => ({
        kind: ship.kind,
        length: SHIP_LENGTHS[ship.kind],
        cells: ship.cells, // Show final position when sunk
      })),
    };

    const view: PlayerView = {
      me: {
        board: myBoard,
      },
      opponent: {
        revealed,
      },
      turn: gameState.turn,
      currentPlayerId: gameState.currentPlayerId,
      stateVersion: gameState.stateVersion,
    };

    if (gameState.winnerPlayerId) {
      view.winnerPlayerId = gameState.winnerPlayerId;
    }

    return view;
  }
}


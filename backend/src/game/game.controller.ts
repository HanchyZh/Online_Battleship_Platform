import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GameService } from './game.service';
import { ViewShapingService } from './view-shaping.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  AttackRequestSchema,
  ShipMoveRequestSchema,
  PlayerView,
  AttackResult,
  TIMING_CONSTANTS,
} from '@battleship/shared';
import { RedisService } from '../redis/redis.service';
import { SocketGateway } from '../socket/socket.gateway';
import { v4 as uuidv4 } from 'uuid';

@ApiTags('game')
@Controller('api/games')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GameController {
  private readonly logger = new Logger(GameController.name);

  constructor(
    private gameService: GameService,
    private viewShapingService: ViewShapingService,
    private redis: RedisService,
    private socketGateway: SocketGateway,
  ) {}

  /**
   * Get game state (shaped view for current player)
   * GET /api/games/:gameId
   * Reference: GameController.java - getGameState()
   */
  @Get(':gameId')
  @ApiOperation({ summary: 'Get game state' })
  @ApiResponse({ status: 200, description: 'Game state retrieved' })
  async getGameState(
    @Param('gameId') gameId: string,
    @CurrentUser() user: { userId: string },
  ): Promise<{ gameId: string; roomId: string; yourView: PlayerView }> {
    const state = await this.gameService.getGameState(gameId);

    // Return shaped view for the requesting player
    const view = this.viewShapingService.createPlayerView(state, user.userId);

    return {
      gameId,
      roomId: state.roomId,
      yourView: view,
    };
  }

  /**
   * Attack action
   * POST /api/games/:gameId/action/attack
   * Reference: GameController.java - attack() (lines 58-181)
   */
  @Post(':gameId/action/attack')
  @ApiOperation({ summary: 'Attack opponent' })
  @ApiResponse({ status: 200, description: 'Attack processed' })
  async attack(
    @Param('gameId') gameId: string,
    @Body() body: unknown,
    @CurrentUser() user: { userId: string },
  ): Promise<AttackResult & { yourView?: PlayerView }> {
    // Validate with Zod
    const request = AttackRequestSchema.parse(body);

    // Check idempotency
    const idempotencyKey = `attack:${gameId}:${request.actionId}`;
    const alreadyProcessed = await this.redis.setNxEx(
      idempotencyKey,
      '1',
      TIMING_CONSTANTS.IDEMPOTENCY_TTL_SECONDS,
    );

    if (!alreadyProcessed) {
      // Already processed, return current state
      const state = await this.gameService.getGameState(gameId);
      const view = this.viewShapingService.createPlayerView(state, user.userId);
      return {
        success: true,
        yourView: view,
      };
    }

    // Process attack
    const result = await this.gameService.processAttack(gameId, user.userId, request);

    if (!result.success) {
      throw new BadRequestException(result.reason || 'Attack failed');
    }

    // Get updated state
    let state = await this.gameService.getGameState(gameId);

    this.logger.log(`============ AFTER ATTACK ============`);
    this.logger.log(`Attacker: ${user.userId}, Turn: ${state.turn}`);

    // Handle game end or switch turn
    if (state.winnerPlayerId) {
      // Game ended - broadcast game ended event and cleanup room
      const roomId = state.roomId;
      if (roomId) {
        this.socketGateway.broadcastGameEnded(roomId, {
          gameId,
          winnerPlayerId: state.winnerPlayerId,
          eventSeq: state.stateVersion,
        });
        
        // Cleanup room after game ends
        await this.gameService.cleanupRoomAfterGame(roomId);
      }
    } else {
      // Switch turn if game not ended
      await this.gameService.switchTurn(state);
      state = await this.gameService.getGameState(gameId);
      
      // Broadcast state update to all players in the room
      const roomId = state.roomId;
      if (roomId) {
        this.socketGateway.broadcastStateUpdated(roomId, {
          gameId,
          turn: state.turn,
          currentPlayerId: state.currentPlayerId,
          eventSeq: state.stateVersion,
        });
      }
    }

    // Return shaped view
    const view = this.viewShapingService.createPlayerView(state, user.userId);

    return {
      ...result,
      yourView: view,
    };
  }

  /**
   * Move ship action
   * POST /api/games/:gameId/action/move
   * Reference: GameController.java - moveShip() (lines 183-265)
   */
  @Post(':gameId/action/move')
  @ApiOperation({ summary: 'Move ship' })
  @ApiResponse({ status: 200, description: 'Ship moved' })
  async moveShip(
    @Param('gameId') gameId: string,
    @Body() body: unknown,
    @CurrentUser() user: { userId: string },
  ): Promise<{ success: boolean; ship?: any; yourView?: PlayerView; reason?: string }> {
    // Validate with Zod
    const request = ShipMoveRequestSchema.parse(body);

    // Check idempotency
    const idempotencyKey = `move:${gameId}:${request.actionId}`;
    const alreadyProcessed = await this.redis.setNxEx(
      idempotencyKey,
      '1',
      TIMING_CONSTANTS.IDEMPOTENCY_TTL_SECONDS,
    );

    if (!alreadyProcessed) {
      // Already processed, return current state
      const state = await this.gameService.getGameState(gameId);
      const view = this.viewShapingService.createPlayerView(state, user.userId);
      return {
        success: true,
        yourView: view,
      };
    }

    // Process move
    const result = await this.gameService.processShipMove(gameId, user.userId, request);

    if (!result.success) {
      throw new BadRequestException(result.reason || 'Move failed');
    }

    // Get updated state
    let state = await this.gameService.getGameState(gameId);

    // Switch turn after successful move
    await this.gameService.switchTurn(state);
    state = await this.gameService.getGameState(gameId);

    // Return shaped view
    const view = this.viewShapingService.createPlayerView(state, user.userId);

    // Broadcast state update to all players in the room
    const roomId = state.roomId;
    if (roomId) {
      this.socketGateway.broadcastStateUpdated(roomId, {
        gameId,
        turn: state.turn,
        currentPlayerId: state.currentPlayerId,
        eventSeq: state.stateVersion,
      });
    }

    return {
      success: true,
      ship: result.ship,
      yourView: view,
    };
  }
}



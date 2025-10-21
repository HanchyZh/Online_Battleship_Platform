import { Injectable, BadRequestException, Logger, Inject, forwardRef, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GameService } from '../game/game.service';
import { SocketGateway } from '../socket/socket.gateway';
import { Room } from '@battleship/shared';
import { v4 as uuidv4 } from 'uuid';

/**
 * Room Service
 * Reference: RoomService.java
 */
@Injectable()
export class RoomService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RoomService.name);
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(
    private prisma: PrismaService,
    private gameService: GameService,
    @Inject(forwardRef(() => SocketGateway))
    private socketGateway: SocketGateway,
  ) {}

  onModuleInit() {
    // Start periodic cleanup of empty rooms every 30 seconds
    this.cleanupInterval = setInterval(() => {
      this.cleanupEmptyRooms(60).catch((error) => {
        this.logger.error('Error during room cleanup:', error);
      });
    }, 30000);

    this.logger.log('Room cleanup service started');
  }

  onModuleDestroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.logger.log('Room cleanup service stopped');
    }
  }

  /**
   * Get all waiting rooms
   * Reference: RoomService.java - getWaitingRooms()
   */
  async getWaitingRooms(): Promise<Room[]> {
    const rooms = await this.prisma.room.findMany({
      where: {
        status: 'WAITING',
      },
      include: {
        players: {
          select: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return rooms.map((room) => ({
      id: room.id,
      status: room.status as any,
      playerIds: room.players.map((p) => p.id),
      gameId: room.gameId,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      lastEmptyAt: room.lastEmptyAt,
    }));
  }

  /**
   * Create a new room
   * Reference: RoomService.java - createRoom()
   */
  async createRoom(userId: string): Promise<Room> {
    const room = await this.prisma.room.create({
      data: {
        id: uuidv4(),
        status: 'WAITING',
        players: {
          connect: [{ id: userId }],
        },
      },
      include: {
        players: true,
      },
    });

    this.logger.log(`Room created: ${room.id} by user ${userId}`);

    return {
      id: room.id,
      status: room.status as any,
      playerIds: room.players.map((p) => p.id),
      gameId: room.gameId,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt,
      lastEmptyAt: room.lastEmptyAt,
    };
  }

  /**
   * Join a room
   * Reference: RoomService.java - joinRoom()
   */
  async joinRoom(roomId: string, userId: string): Promise<{ room: Room; gameId?: string }> {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { players: true },
    });

    if (!room) {
      throw new BadRequestException('Room not found');
    }

    // Check if user is already in the room
    const alreadyInRoom = room.players.some((p) => p.id === userId);
    
    if (alreadyInRoom) {
      // If game already started, return gameId to let user rejoin
      if (room.gameId) {
        this.logger.log(`User ${userId} rejoining room ${roomId} with game ${room.gameId}`);
        return {
          room: {
            id: room.id,
            status: room.status as any,
            playerIds: room.players.map((p) => p.id),
            gameId: room.gameId,
            createdAt: room.createdAt,
            updatedAt: room.updatedAt,
            lastEmptyAt: room.lastEmptyAt,
          },
          gameId: room.gameId,
        };
      }
      // If still waiting, just return room info
      this.logger.log(`User ${userId} already in room ${roomId}, returning room info`);
      return {
        room: {
          id: room.id,
          status: room.status as any,
          playerIds: room.players.map((p) => p.id),
          gameId: room.gameId,
          createdAt: room.createdAt,
          updatedAt: room.updatedAt,
          lastEmptyAt: room.lastEmptyAt,
        },
      };
    }

    if (room.players.length >= 2) {
      throw new BadRequestException('Room is full');
    }

    // Add player to room
    const updatedRoom = await this.prisma.room.update({
      where: { id: roomId },
      data: {
        players: {
          connect: [{ id: userId }],
        },
        status: room.players.length + 1 >= 2 ? 'FULL' : 'WAITING',
        updatedAt: new Date(),
      },
      include: { players: true },
    });

    this.logger.log(`User ${userId} joined room ${roomId}`);

    // If room is full, start game
    let gameId: string | undefined;
    if (updatedRoom.players.length === 2) {
      gameId = await this.startGame(updatedRoom);
      this.logger.log(`Game started with ID: ${gameId}, broadcasting to users`);
    }

    return {
      room: {
        id: updatedRoom.id,
        status: updatedRoom.players.length === 2 ? 'IN_GAME' : (updatedRoom.status as any),
        playerIds: updatedRoom.players.map((p) => p.id),
        gameId: gameId || updatedRoom.gameId, // Use the newly created gameId if available
        createdAt: updatedRoom.createdAt,
        updatedAt: updatedRoom.updatedAt,
        lastEmptyAt: updatedRoom.lastEmptyAt,
      },
      gameId,
    };
  }

  /**
   * Leave a room
   * Reference: RoomService.java - leaveRoom()
   */
  async leaveRoom(roomId: string, userId: string): Promise<Room> {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { players: true },
    });

    if (!room) {
      throw new BadRequestException('Room not found');
    }

    // Check if this is the last player
    const isLastPlayer = room.players.length === 1 && room.players.some((p) => p.id === userId);

    if (isLastPlayer) {
      // Delete room immediately when last player leaves
      await this.prisma.room.delete({
        where: { id: roomId },
      });

      this.logger.log(`User ${userId} left room ${roomId} - Room deleted (last player)`);

      return {
        id: room.id,
        status: 'DELETED' as any,
        playerIds: [],
        gameId: room.gameId,
        createdAt: room.createdAt,
        updatedAt: new Date(),
        lastEmptyAt: new Date(),
      };
    }

    // Otherwise, just remove the player
    const updatedRoom = await this.prisma.room.update({
      where: { id: roomId },
      data: {
        players: {
          disconnect: [{ id: userId }],
        },
        status: room.players.length - 1 === 0 ? 'WAITING' : room.status,
        updatedAt: new Date(),
      },
      include: { players: true },
    });

    this.logger.log(`User ${userId} left room ${roomId}`);

    return {
      id: updatedRoom.id,
      status: updatedRoom.status as any,
      playerIds: updatedRoom.players.map((p) => p.id),
      gameId: updatedRoom.gameId,
      createdAt: updatedRoom.createdAt,
      updatedAt: updatedRoom.updatedAt,
      lastEmptyAt: updatedRoom.lastEmptyAt,
    };
  }

  /**
   * Start game when room is full
   * Reference: RoomService.java - startGame()
   */
  private async startGame(room: any): Promise<string> {
    const gameId = uuidv4();
    const playerIds = room.players.map((p: any) => p.id);

    // Randomly choose who goes first
    const firstPlayerIdx = Math.random() < 0.5 ? 0 : 1;
    const firstPlayerId = playerIds[firstPlayerIdx];
    const secondPlayerId = playerIds[1 - firstPlayerIdx];

    // Create game entity
    await this.prisma.game.create({
      data: {
        id: gameId,
        roomId: room.id,
        status: 'ACTIVE',
        firstPlayerId,
        secondPlayerId,
        currentPlayerId: firstPlayerId,
        turn: 1,
        players: {
          connect: playerIds.map((id: string) => ({ id })),
        },
      },
    });

    // Initialize game state with ship placement
    await this.gameService.initializeGame(gameId, room.id, firstPlayerId, secondPlayerId);

    // Update room
    await this.prisma.room.update({
      where: { id: room.id },
      data: {
        status: 'IN_GAME',
        gameId,
        updatedAt: new Date(),
      },
    });

    this.logger.log(`Game started: ${gameId} in room ${room.id}`);

    // Broadcast game started event to all players in the room
    this.socketGateway.broadcastGameStarted(room.id, {
      gameId,
      roomId: room.id,
      firstPlayerId,
      secondPlayerId,
      currentPlayerId: firstPlayerId,
    });

    return gameId;
  }

  /**
   * Clean up empty rooms (called periodically)
   * Reference: RoomService.java - cleanupEmptyRooms()
   */
  async cleanupEmptyRooms(ttlSeconds: number): Promise<number> {
    const threshold = new Date(Date.now() - ttlSeconds * 1000);

    // Clean up rooms with no players that are older than threshold
    const emptyRoomsResult = await this.prisma.room.deleteMany({
      where: {
        players: {
          none: {},
        },
        updatedAt: {
          lt: threshold,
        },
      },
    });

    // Clean up rooms that haven't been updated for a long time (zombie rooms)
    // These are rooms where players might have disconnected without properly leaving
    const zombieRoomsResult = await this.prisma.room.deleteMany({
      where: {
        updatedAt: {
          lt: new Date(Date.now() - 1 * 60 * 1000), // 1 minute ago (for testing)
        },
        status: 'WAITING',
        gameId: null, // Only waiting rooms, not active games
      },
    });

    const totalCleaned = emptyRoomsResult.count + zombieRoomsResult.count;

    if (totalCleaned > 0) {
      this.logger.log(`Cleaned up ${emptyRoomsResult.count} empty rooms and ${zombieRoomsResult.count} zombie rooms`);
    }

    return totalCleaned;
  }

  /**
   * Force cleanup all rooms (admin method)
   * This will delete all rooms regardless of their state
   */
  async forceCleanupAllRooms(): Promise<number> {
    const result = await this.prisma.room.deleteMany({});
    
    if (result.count > 0) {
      this.logger.log(`Force cleaned up ${result.count} rooms`);
    }

    return result.count;
  }
}


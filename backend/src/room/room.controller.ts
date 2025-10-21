import { Controller, Get, Post, Param, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RoomService } from './room.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Room } from '@battleship/shared';

@ApiTags('rooms')
@Controller('api')
export class RoomController {
  private readonly logger = new Logger(RoomController.name);

  constructor(private roomService: RoomService) {}

  /**
   * Health check
   * GET /api/health
   */
  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  health(): { status: string } {
    return { status: 'ok' };
  }

  /**
   * Get all waiting rooms
   * GET /api/rooms
   */
  @Get('rooms')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get waiting rooms' })
  @ApiResponse({ status: 200, description: 'List of rooms' })
  async getRooms(): Promise<Room[]> {
    return this.roomService.getWaitingRooms();
  }

  /**
   * Create a new room
   * POST /api/rooms
   */
  @Post('rooms')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create room' })
  @ApiResponse({ status: 201, description: 'Room created' })
  async createRoom(@CurrentUser() user: { userId: string }): Promise<{ roomId: string }> {
    const room = await this.roomService.createRoom(user.userId);
    return { roomId: room.id };
  }

  /**
   * Join a room
   * POST /api/rooms/:roomId/join
   */
  @Post('rooms/:roomId/join')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Join room' })
  @ApiResponse({ status: 200, description: 'Joined room' })
  async joinRoom(
    @Param('roomId') roomId: string,
    @CurrentUser() user: { userId: string },
  ): Promise<{ room: Room; gameId?: string }> {
    return this.roomService.joinRoom(roomId, user.userId);
  }

  /**
   * Leave a room
   * POST /api/rooms/:roomId/leave
   */
  @Post('rooms/:roomId/leave')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Leave room' })
  @ApiResponse({ status: 200, description: 'Left room' })
  async leaveRoom(
    @Param('roomId') roomId: string,
    @CurrentUser() user: { userId: string },
  ): Promise<Room> {
    return this.roomService.leaveRoom(roomId, user.userId);
  }

  /**
   * Clean up empty rooms (admin endpoint)
   * POST /api/rooms/cleanup
   */
  @Post('rooms/cleanup')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Clean up empty rooms' })
  @ApiResponse({ status: 200, description: 'Cleanup completed' })
  async cleanupRooms(): Promise<{ cleanedCount: number }> {
    const cleanedCount = await this.roomService.cleanupEmptyRooms(0); // Clean all empty rooms
    return { cleanedCount };
  }

  /**
   * Force cleanup all rooms (admin endpoint)
   * POST /api/rooms/force-cleanup
   */
  @Post('rooms/force-cleanup')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Force cleanup all rooms' })
  @ApiResponse({ status: 200, description: 'Force cleanup completed' })
  async forceCleanupRooms(): Promise<{ cleanedCount: number }> {
    const cleanedCount = await this.roomService.forceCleanupAllRooms();
    return { cleanedCount };
  }
}


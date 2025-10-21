import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RedisService } from '../redis/redis.service';

/**
 * Socket.IO Gateway
 * Reference: WebSocketConfig.java
 */
@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SocketGateway.name);

  constructor(
    private jwtService: JwtService,
    private redis: RedisService,
  ) {}

  /**
   * Handle client connection
   */
  async handleConnection(client: Socket) {
    try {
      // Extract JWT from cookie or query
      const token = this.extractToken(client);
      
      if (!token) {
        this.logger.warn(`Client ${client.id} connected without token`);
        client.emit('error', { message: 'Authentication required' });
        client.disconnect();
        return;
      }

      // Verify JWT
      const payload = this.jwtService.verify(token);
      const userId = payload.sub;

      // Store user info in socket
      client.data.userId = userId;
      client.data.email = payload.email;

      this.logger.log(`Client connected: ${client.id}, user: ${userId}`);
      
      client.emit('connected', { userId, email: payload.email });
    } catch (error) {
      this.logger.error(`Connection error: ${error.message}`);
      client.emit('error', { message: 'Authentication failed' });
      client.disconnect();
    }
  }

  /**
   * Handle client disconnection
   */
  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}, user: ${client.data.userId}`);
  }

  /**
   * Join a room channel
   */
  @SubscribeMessage('room:join')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    client.join(`room:${data.roomId}`);
    this.logger.log(`User ${client.data.userId} joined room ${data.roomId}`);
    
    return { success: true };
  }

  /**
   * Leave a room channel
   */
  @SubscribeMessage('room:leave')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    client.leave(`room:${data.roomId}`);
    this.logger.log(`User ${client.data.userId} left room ${data.roomId}`);
    
    return { success: true };
  }

  /**
   * Broadcast game started event
   */
  broadcastGameStarted(roomId: string, payload: any) {
    this.server.to(`room:${roomId}`).emit('game:started', {
      eventId: payload.eventId || this.generateEventId(),
      eventSeq: payload.eventSeq || 1,
      type: 'game:started',
      payload,
    });

    this.logger.log(`Broadcasted game:started to room ${roomId}`);
  }

  /**
   * Broadcast state updated event
   */
  broadcastStateUpdated(roomId: string, payload: any) {
    this.server.to(`room:${roomId}`).emit('game:state_updated', {
      eventId: payload.eventId || this.generateEventId(),
      eventSeq: payload.eventSeq,
      type: 'game:state_updated',
      payload,
    });

    this.logger.debug(`Broadcasted state_updated to room ${roomId}`);
  }

  /**
   * Broadcast game ended event
   */
  broadcastGameEnded(roomId: string, payload: any) {
    this.server.to(`room:${roomId}`).emit('game:ended', {
      eventId: payload.eventId || this.generateEventId(),
      eventSeq: payload.eventSeq,
      type: 'game:ended',
      payload,
    });

    this.logger.log(`Broadcasted game:ended to room ${roomId}`);
  }

  /**
   * Send AI suggestion to specific user (streaming)
   */
  async sendAISuggestion(userId: string, gameId: string, suggestion: any) {
    // Find user's socket
    const sockets = await this.server.fetchSockets();
    const userSocket = sockets.find((s: any) => s.data.userId === userId);

    if (userSocket) {
      userSocket.emit('ai:suggestion', {
        eventId: this.generateEventId(),
        type: 'ai:suggestion',
        payload: {
          gameId,
          suggestion,
        },
      });

      this.logger.log(`Sent AI suggestion to user ${userId}`);
    } else {
      this.logger.warn(`User ${userId} not connected`);
    }
  }

  /**
   * Extract JWT token from socket
   */
  private extractToken(client: Socket): string | null {
    // Try from query parameter
    const queryToken = client.handshake.query.token;
    if (queryToken && typeof queryToken === 'string') {
      return queryToken;
    }

    // Try from auth header
    const authHeader = client.handshake.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Try from cookie
    const cookies = client.handshake.headers.cookie;
    if (cookies) {
      const match = cookies.match(/jwt=([^;]+)/);
      if (match) {
        return match[1];
      }
    }

    return null;
  }

  /**
   * Generate unique event ID
   */
  private generateEventId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}



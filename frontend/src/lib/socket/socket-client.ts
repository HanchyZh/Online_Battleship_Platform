import { io, Socket } from 'socket.io-client';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

let socket: Socket | null = null;

/**
 * Get or create Socket.IO client
 * Reference: useWebSocket.ts from SpringBoot version
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(WS_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      console.log('✅ Socket.IO connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket.IO disconnected:', reason);
    });

    socket.on('error', (error) => {
      console.error('Socket.IO error:', error);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error);
    });
  }

  return socket;
}

/**
 * Disconnect socket
 */
export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

/**
 * Join a room channel
 */
export function joinRoom(roomId: string) {
  const s = getSocket();
  s.emit('room:join', { roomId });
  console.log(`Joined room: ${roomId}`);
}

/**
 * Leave a room channel
 */
export function leaveRoom(roomId: string) {
  const s = getSocket();
  s.emit('room:leave', { roomId });
  console.log(`Left room: ${roomId}`);
}



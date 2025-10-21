import { io, Socket } from 'socket.io-client';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

let socket: Socket | null = null;

/**
 * Get or create Socket.IO client with exponential backoff reconnection
 * Reference: useWebSocket.ts from SpringBoot version
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(WS_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,        // Initial delay: 1s
      reconnectionDelayMax: 30000,     // Max delay: 30s (exponential backoff cap)
      randomizationFactor: 0.5,        // Randomize delay ±50% to prevent thundering herd
      timeout: 20000,                  // Connection timeout
    });

    let reconnectAttempts = 0;

    socket.on('connect', () => {
      reconnectAttempts = 0;
      console.log('✅ Socket.IO connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket.IO disconnected:', reason);
    });

    socket.on('reconnect_attempt', (attempt) => {
      reconnectAttempts = attempt;
      // Calculate current exponential backoff delay
      const exponentialDelay = Math.min(
        Math.pow(2, attempt - 1) * 1000,
        30000
      );
      console.log(
        `🔄 Socket.IO reconnection attempt ${attempt}, next delay: ~${exponentialDelay}ms`
      );
    });

    socket.on('reconnect', (attempt) => {
      console.log(`✅ Socket.IO reconnected after ${attempt} attempts`);
    });

    socket.on('reconnect_failed', () => {
      console.error('❌ Socket.IO reconnection failed after all attempts');
    });

    socket.on('error', (error) => {
      console.error('❌ Socket.IO error:', error);
    });

    socket.on('connect_error', (error) => {
      console.error(`❌ Socket.IO connection error (attempt ${reconnectAttempts}):`, error.message);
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



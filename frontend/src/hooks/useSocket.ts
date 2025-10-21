import { useEffect, useCallback } from 'react';
import { getSocket, disconnectSocket } from '@/lib/socket/socket-client';
import { useConnectionStore } from '@/stores/connection.store';

/**
 * Socket.IO hook
 * Reference: useWebSocket.ts from SpringBoot version
 */
export function useSocket() {
  const { setConnected, setSocket, setReconnecting } = useConnectionStore();

  useEffect(() => {
    const socket = getSocket();
    setSocket(socket);

    socket.on('connect', () => {
      setConnected(true);
      setReconnecting(false);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('reconnect_attempt', () => {
      setReconnecting(true);
    });

    return () => {
      disconnectSocket();
      setSocket(null);
      setConnected(false);
    };
  }, [setConnected, setSocket, setReconnecting]);

  const subscribe = useCallback((event: string, handler: (data: any) => void) => {
    const socket = getSocket();
    socket.on(event, handler);
    
    return () => {
      socket.off(event, handler);
    };
  }, []);

  return { subscribe };
}



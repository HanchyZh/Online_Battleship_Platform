import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Socket } from 'socket.io-client';

/**
 * Connection Store - Zustand
 * Manages WebSocket connection state
 */
interface ConnectionStore {
  socket: Socket | null;
  connected: boolean;
  reconnecting: boolean;
  lastHeartbeat: number | null;

  // Actions
  setSocket: (socket: Socket | null) => void;
  setConnected: (connected: boolean) => void;
  setReconnecting: (reconnecting: boolean) => void;
  setLastHeartbeat: (timestamp: number) => void;
}

export const useConnectionStore = create<ConnectionStore>()(
  devtools((set) => ({
    socket: null,
    connected: false,
    reconnecting: false,
    lastHeartbeat: null,

    setSocket: (socket: Socket | null) => set({ socket }),
    setConnected: (connected: boolean) => set({ connected }),
    setReconnecting: (reconnecting: boolean) => set({ reconnecting }),
    setLastHeartbeat: (lastHeartbeat: number) => set({ lastHeartbeat }),
  })),
);



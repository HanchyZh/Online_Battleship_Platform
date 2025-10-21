import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { PlayerView, AISuggestion } from '@battleship/shared';

/**
 * Game Store - Zustand
 * Replaces Redux gameSlice from SpringBoot version
 */
interface GameStore {
  gameId: string | null;
  roomId: string | null;
  yourView: PlayerView | null;
  suggestion: AISuggestion | null;
  lastEventSeq: number;
  loading: boolean;
  error: string | null;

  // Actions
  setGameId: (gameId: string) => void;
  setRoomId: (roomId: string) => void;
  setYourView: (view: PlayerView) => void;
  setSuggestion: (suggestion: AISuggestion | null) => void;
  setLastEventSeq: (seq: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearGame: () => void;
}

export const useGameStore = create<GameStore>()(
  devtools((set) => ({
    gameId: null,
    roomId: null,
    yourView: null,
    suggestion: null,
    lastEventSeq: 0,
    loading: false,
    error: null,

    setGameId: (gameId: string) => set({ gameId }),
    setRoomId: (roomId: string) => set({ roomId }),
    setYourView: (yourView: PlayerView) => set({ yourView }),
    setSuggestion: (suggestion: AISuggestion | null) => set({ suggestion }),
    setLastEventSeq: (lastEventSeq: number) => set({ lastEventSeq }),
    setLoading: (loading: boolean) => set({ loading }),
    setError: (error: string | null) => set({ error }),
    clearGame: () =>
      set({
        gameId: null,
        roomId: null,
        yourView: null,
        suggestion: null,
        lastEventSeq: 0,
        error: null,
      }),
  })),
);



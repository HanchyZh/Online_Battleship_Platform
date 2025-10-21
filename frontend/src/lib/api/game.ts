import axios from 'axios';
import { Coord } from '@battleship/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const client = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export type AiProvider = 'local' | 'openai' | 'deepseek';

export const gameApi = {
  getGameState: async (gameId: string) => {
    const response = await client.get(`/api/games/${gameId}`);
    return response.data;
  },

  attack: async (
    gameId: string,
    actionId: string,
    turnNumber: number,
    target: Coord,
  ) => {
    const response = await client.post(`/api/games/${gameId}/action/attack`, {
      actionId,
      turnNumber,
      type: 'ATTACK',
      target,
    });
    return response.data;
  },

  moveShip: async (
    gameId: string,
    actionId: string,
    turnNumber: number,
    shipId: string,
    newPosition: Coord,
    isHorizontal: boolean,
  ) => {
    const response = await client.post(`/api/games/${gameId}/action/move`, {
      actionId,
      turnNumber,
      shipId,
      newPosition,
      isHorizontal,
    });
    return response.data;
  },

  requestSuggestion: async (gameId: string, provider?: AiProvider) => {
    const response = await client.post(`/api/games/${gameId}/suggest`, { provider });
    return response.data;
  },

  getAiProvider: async () => {
    const response = await client.get('/api/games/ai/provider');
    return response.data;
  },

  setAiProvider: async (provider: AiProvider) => {
    const response = await client.put('/api/games/ai/provider', { provider });
    return response.data;
  },
};



import axios from 'axios';
import { Room } from '@battleship/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const client = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const roomApi = {
  getRooms: async (): Promise<Room[]> => {
    const response = await client.get('/api/rooms');
    return response.data;
  },

  createRoom: async (): Promise<{ roomId: string }> => {
    const response = await client.post('/api/rooms');
    return response.data;
  },

  joinRoom: async (roomId: string): Promise<{ room: Room; gameId?: string }> => {
    const response = await client.post(`/api/rooms/${roomId}/join`);
    return response.data;
  },

  leaveRoom: async (roomId: string): Promise<Room> => {
    const response = await client.post(`/api/rooms/${roomId}/leave`);
    return response.data;
  },
};



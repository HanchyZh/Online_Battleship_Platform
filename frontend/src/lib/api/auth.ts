import axios from 'axios';
import { AuthResponse } from '@battleship/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const client = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authApi = {
  register: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await client.post('/auth/register', { email, password });
    return response.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await client.post('/auth/login', { email, password });
    return response.data;
  },

  logout: async (): Promise<void> => {
    await client.post('/auth/logout');
  },
};



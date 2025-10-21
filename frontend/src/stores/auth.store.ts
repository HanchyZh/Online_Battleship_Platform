import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { authApi } from '@/lib/api/auth';

/**
 * Auth Store - Zustand
 * Replaces Redux authSlice from SpringBoot version
 */
interface AuthStore {
  userId: string | null;
  email: string | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setAuth: (userId: string, email: string) => void;
  clearAuth: () => void;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set) => ({
        userId: null,
        email: null,
        loading: false,
        error: null,

        login: async (email: string, password: string) => {
          set({ loading: true, error: null });
          try {
            const response = await authApi.login(email, password);
            set({
              userId: response.userId,
              email: response.email,
              loading: false,
            });
          } catch (error: any) {
            const errorMsg = error.response?.data?.message || 'Login failed';
            set({ loading: false, error: errorMsg });
            throw error;
          }
        },

        register: async (email: string, password: string) => {
          set({ loading: true, error: null });
          try {
            await authApi.register(email, password);
            set({ loading: false });
          } catch (error: any) {
            const errorMsg = error.response?.data?.message || 'Registration failed';
            set({ loading: false, error: errorMsg });
            throw error;
          }
        },

        logout: async () => {
          try {
            await authApi.logout();
          } catch (error) {
            console.error('Logout error:', error);
          } finally {
            set({ userId: null, email: null, error: null });
          }
        },

        setAuth: (userId: string, email: string) => {
          set({ userId, email, error: null });
        },

        clearAuth: () => {
          set({ userId: null, email: null, error: null });
        },

        setError: (error: string | null) => {
          set({ error });
        },
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          userId: state.userId,
          email: state.email,
        }),
      },
    ),
  ),
);



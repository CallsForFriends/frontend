import { create } from 'zustand';
import type { ExtendedUserInfo } from '@/types/api';

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  currentUser: ExtendedUserInfo | null;
  
  setAuth: (token: string, user: ExtendedUserInfo) => void;
  clearAuth: () => void;
  updateUser: (user: ExtendedUserInfo) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: !!localStorage.getItem('authToken'),
  token: localStorage.getItem('authToken'),
  currentUser: null,

  setAuth: (token, user) => {
    localStorage.setItem('authToken', token);
    set({ isAuthenticated: true, token, currentUser: user });
  },

  clearAuth: () => {
    localStorage.removeItem('authToken');
    set({ isAuthenticated: false, token: null, currentUser: null });
  },

  updateUser: (user) => {
    set({ currentUser: user });
  },
}));


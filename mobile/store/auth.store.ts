import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

import type { RegisterDraft, User, UserRole } from '@/types';

const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';

interface AuthState {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  pendingRegistration: RegisterDraft | null;
  setAuth: (user: User, token: string, role: string) => void;
  clearAuth: () => void;
  rehydrate: () => Promise<void>;
  setPendingRegistration: (draft: RegisterDraft | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  role: null,
  isAuthenticated: false,
  pendingRegistration: null,
  setAuth: (user, token, role) => {
    void SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
    void SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(user));

    set({
      user,
      token,
      role: role as UserRole,
      isAuthenticated: true,
      pendingRegistration: null,
    });
  },
  clearAuth: () => {
    void Promise.all([
      SecureStore.deleteItemAsync(AUTH_TOKEN_KEY),
      SecureStore.deleteItemAsync(AUTH_USER_KEY),
    ]);

    set({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
      pendingRegistration: null,
    });
  },
  rehydrate: async () => {
    try {
      const [token, userJson] = await Promise.all([
        SecureStore.getItemAsync(AUTH_TOKEN_KEY),
        SecureStore.getItemAsync(AUTH_USER_KEY),
      ]);

      if (!token || !userJson) {
        set({ user: null, token: null, role: null, isAuthenticated: false });
        return;
      }

      const user = JSON.parse(userJson) as User;

      set({
        user,
        token,
        role: user.role,
        isAuthenticated: true,
      });
    } catch {
      set({ user: null, token: null, role: null, isAuthenticated: false });
    }
  },
  setPendingRegistration: (pendingRegistration) => set({ pendingRegistration }),
}));

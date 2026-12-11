import { create } from 'zustand';
import type { User } from '../types';
import { authService } from '../services/auth';
import { tokenStorage } from '../services/api';
import { disconnectSocket } from '../services/socket';

interface AuthState { user: User | null; isHydrating: boolean; isAuthenticated: boolean; setSession: (user: User) => void; hydrate: () => Promise<void>; signOut: () => Promise<void>; expireSession: () => Promise<void>; }
export const useAuthStore = create<AuthState>((set) => ({
  user: null, isHydrating: true, isAuthenticated: false,
  setSession: (user) => set({ user, isAuthenticated: true }),
  hydrate: async () => {
    try {
      const token = await tokenStorage.get();
      if (!token) { set({ user: null, isAuthenticated: false, isHydrating: false }); return; }
      const cached = await authService.cachedUser();
      if (cached) set({ user: cached, isAuthenticated: true });
      try { const user = await authService.me(); set({ user, isAuthenticated: true }); }
      catch (error: any) {
        if (error?.status === 401) { await authService.clearLocal(); set({ user: null, isAuthenticated: false }); }
        else if (!cached) { set({ user: null, isAuthenticated: false }); }
      }
    } catch { set({ user: null, isAuthenticated: false }); }
    finally { set({ isHydrating: false }); }
  },
  signOut: async () => { await authService.logout(); disconnectSocket(); set({ user: null, isAuthenticated: false }); },
  expireSession: async () => { await authService.clearLocal(); disconnectSocket(); set({ user: null, isAuthenticated: false }); }
}));

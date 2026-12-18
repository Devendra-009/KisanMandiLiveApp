import { create } from 'zustand';
import type { User } from '../types';
import { authService } from '../services/auth';
import { tokenStorage } from '../services/api';
import { disconnectSocket } from '../services/socket';

interface AuthState { user: User | null; isHydrating: boolean; isAuthenticated: boolean; setSession: (user: User) => void; hydrate: () => Promise<void>; signOut: () => Promise<void>; expireSession: () => Promise<void>; }
let revision = 0;
export const useAuthStore = create<AuthState>((set) => ({
  user: null, isHydrating: true, isAuthenticated: false,
  setSession: (user) => { revision++; set({ user, isAuthenticated: true, isHydrating: false }); },
  hydrate: async () => {
    const current = ++revision;
    try {
      const [token, cached] = await Promise.all([tokenStorage.get(), authService.cachedUser()]);
      if (revision !== current) return;
      if (!token) { set({ user: null, isAuthenticated: false, isHydrating: false }); return; }
      if (cached) set({ user: cached, isAuthenticated: true, isHydrating: false });
      try {
        const user = await authService.me();
        if (revision !== current) return;
        set({ user, isAuthenticated: true });
        void authService.cacheUser(user).catch(() => undefined);
      }
      catch (error: any) {
        if (revision !== current) return;
        if (error?.status === 401 || error?.status === 403) { await authService.clearLocal(); set({ user: null, isAuthenticated: false }); }
        else if (!cached) { set({ user: null, isAuthenticated: false }); }
      }
    } catch { if (revision === current) set({ user: null, isAuthenticated: false }); }
    finally { if (revision === current) set({ isHydrating: false }); }
  },
  signOut: async () => { revision++; disconnectSocket(); try { await authService.logout(); } finally { set({ user: null, isAuthenticated: false, isHydrating: false }); } },
  expireSession: async () => { revision++; disconnectSocket(); set({ user: null, isAuthenticated: false, isHydrating: false }); await authService.clearLocal(); }
}));

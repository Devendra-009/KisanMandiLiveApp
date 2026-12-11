import * as SecureStore from 'expo-secure-store';
import { API_ROUTES } from '../config/api';
import { api, tokenStorage } from './api';
import { normalizeUser, unwrap } from '../utils/normalize';
import type { User } from '../types';

const USER_KEY = 'km_cached_user';
export interface AuthResult { token: string; user: User; }
function parseAuth(payload: any): AuthResult {
  const data = unwrap<any>(payload) ?? {};
  const token = data.token ?? data.accessToken ?? data.jwt ?? data.session?.accessToken;
  const user = normalizeUser(data.user ?? data.profile ?? data);
  if (!token) throw new Error(data.message || 'The server did not return an access token. Check your login API response.');
  if (!user) throw new Error('The server did not return a valid user profile.');
  return { token: String(token), user };
}
async function persist(result: AuthResult) {
  await tokenStorage.set(result.token);
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(result.user));
}
export const authService = {
  async login(payload: { identifier: string; password: string }): Promise<AuthResult> {
    const { data } = await api.post(API_ROUTES.auth.login, payload);
    const result = parseAuth(data); await persist(result); return result;
  },
  async register(payload: { fullName: string; email: string; password: string; phone?: string; role: string; state?: string; district?: string }): Promise<AuthResult> {
    const { data } = await api.post(API_ROUTES.auth.register, payload);
    const result = parseAuth(data);
    await persist(result);
    return result;
  },
  async googleLogin(idToken: string): Promise<AuthResult> {
    const { data } = await api.post(API_ROUTES.auth.google, { credential: idToken });
    const result = parseAuth(data); await persist(result); return result;
  },
  async me(): Promise<User> {
    const { data } = await api.get(API_ROUTES.auth.me);
    const user = normalizeUser(unwrap(data));
    if (!user) throw new Error('Could not read the user profile from the server.');
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)); return user;
  },
  async cachedUser(): Promise<User | null> {
    const raw = await SecureStore.getItemAsync(USER_KEY);
    if (!raw) return null;
    try { return normalizeUser(JSON.parse(raw)); } catch { return null; }
  },
  async logout(): Promise<void> {
    try { await api.post(API_ROUTES.auth.logout); } catch { /* Local sign-out must still succeed if the server is offline. */ }
    await tokenStorage.clear(); await SecureStore.deleteItemAsync(USER_KEY);
  },
  async forgotPassword(email: string): Promise<void> {
    await api.post(API_ROUTES.auth.forgotPassword, { email });
  },
  async clearLocal(): Promise<void> { await tokenStorage.clear(); await SecureStore.deleteItemAsync(USER_KEY); }
};

import * as SecureStore from 'expo-secure-store';
import { API_ROUTES, API_BASE_URL } from '../config/api';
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
  async googleLogin(): Promise<AuthResult | null> {
    const browser = await import('expo-web-browser');
    const start = await api.post('/auth/google/mobile/start').catch(error => {
      if (error?.status === 404) throw new Error('This API has no mobile Google sign-in route. Deploy the updated backend and check the app API URL.');
      throw error;
    });
    const { url, claim, callbackOrigin } = unwrap<{ url: string; claim: string; callbackOrigin?: string }>(start.data);
    const apiOrigin = API_BASE_URL.split("/").slice(0, 3).join("/");
    if (callbackOrigin && callbackOrigin !== apiOrigin) {
      throw new Error('Google sign-in must use the HTTPS API configured as the Google callback. Switch the app API URL to that backend.');
    }
    if (!url.startsWith('https://accounts.google.com/')) throw new Error('Invalid Google sign-in URL.');
    const reply = await browser.openAuthSessionAsync(url, 'kisanmandi://google-auth');
    if (reply.type !== 'success') return null;
    const ticket = /^kisanmandi:\/\/google-auth\?ticket=([a-zA-Z0-9_-]{43})$/.exec(reply.url)?.[1];
    if (!ticket) throw new Error('Google sign-in was not completed.');
    const { data } = await api.post('/auth/google/mobile/finish', { claim, ticket });
    const result = parseAuth(data); await persist(result); return result;
  },
  async me(): Promise<User> {
    const { data } = await api.get(API_ROUTES.auth.me);
    const user = normalizeUser(unwrap(data));
    if (!user) throw new Error('Could not read the user profile from the server.');
    return user;
  },
  async cacheUser(user: User) {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  },
  async cachedUser(): Promise<User | null> {
    const raw = await SecureStore.getItemAsync(USER_KEY);
    if (!raw) return null;
    try { return normalizeUser(JSON.parse(raw)); } catch { return null; }
  },
  async logout(): Promise<void> {
    await this.clearLocal();
  },
  async forgotPassword(email: string): Promise<void> {
    await api.post(API_ROUTES.auth.forgotPassword, { email });
  },
  async resetPassword(email: string, code: string, password: string): Promise<void> {
    await api.post('/auth/reset-password', { email, code, password });
  },
  async clearLocal(): Promise<void> { await tokenStorage.clear(); await SecureStore.deleteItemAsync(USER_KEY); }
};

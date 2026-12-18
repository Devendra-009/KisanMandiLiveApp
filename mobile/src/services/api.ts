import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../config/api';
import { AppError, toAppError } from '../utils/errors';

const TOKEN_KEY = 'km_access_token';
let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) { unauthorizedHandler = handler; }
export const api = axios.create({ baseURL: API_BASE_URL, timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: 'application/json', 'X-Client-Type': 'mobile', 'Content-Type': 'application/json' } });

api.interceptors.request.use(async (config) => {
  const token = await tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use((response) => response, async (error: AxiosError) => {
  // Expire local credentials only on an actual 401. Network/5xx errors never log a user out.
  if (error.response?.status === 401 && error.config?.headers.get('Authorization')) unauthorizedHandler?.();
  return Promise.reject(toAppError(error));
});

let sessionToken: Promise<string | null> | undefined;
export const tokenStorage = {
  get() {
    return sessionToken ??= SecureStore.getItemAsync(TOKEN_KEY).catch(error => {
      sessionToken = undefined;
      throw error;
    });
  },
  async set(token: string) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    sessionToken = Promise.resolve(token);
  },
  async clear() {
    sessionToken = Promise.resolve(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
};

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try { const response = await api.request<T>(config); return response.data; }
  catch (error) { throw toAppError(error); }
}

export function getApiErrorMessage(error: unknown): string { return toAppError(error).message; }
export function isUnauthorized(error: unknown): boolean { return error instanceof AppError && error.status === 401; }

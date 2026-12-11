import { api } from './api';
import { asArray } from '../utils/normalize';

export type AdminSection = 'reports' | 'users' | 'posts' | 'crops' | 'mandis';
export interface AdminItem {
  _id: string; fullName?: string; role?: string; name?: string; nameHi?: string;
  isActive?: boolean; isBlocked?: boolean; reason?: string; details?: string; status?: string;
  moderationStatus?: string; description?: string; price?: number; district?: string; state?: string;
  farmer?: { _id: string; fullName?: string }; crop?: { _id: string; name?: string; nameHi?: string };
  post?: { _id: string; description?: string };
}
export async function listAdmin(section: AdminSection): Promise<AdminItem[]> {
  const { data } = await api.get('/admin/' + section);
  return asArray(data);
}
export async function updateAdmin(path: string, payload?: Record<string, unknown>) {
  await api.patch('/admin/' + path, payload);
}
export async function createCatalog(section: 'crops' | 'mandis', payload: Record<string, string>) {
  await api.post('/admin/' + section, payload);
}

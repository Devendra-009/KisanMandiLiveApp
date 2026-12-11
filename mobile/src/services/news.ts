import { api } from './api';
import { unwrap } from '../utils/normalize';

export type NewsKind = 'news' | 'announcement';
export type NewsDraft = { title: string; body: string; titleHi: string; bodyHi: string; kind: NewsKind };
export type NewsPhoto = { uri: string; name: string; type: string };
export type NewsItem = NewsDraft & { _id: string; imageUrl?: string; createdAt: string };
export async function getNews(): Promise<{ items: NewsItem[]; announcement: NewsItem | null }> {
  const { data } = await api.get('/news');
  return unwrap(data);
}
export async function publishNews(draft: NewsDraft, photo?: NewsPhoto) {
  const form = new FormData();
  Object.entries(draft).forEach(([key, value]) => form.append(key, value));
  if (photo) form.append('image', photo as unknown as Blob);
  await api.post('/news', form, { headers: { 'Content-Type': 'multipart/form-data' } });
}
export async function unpublishNews(id: string) {
  await api.delete('/news/' + encodeURIComponent(id));
}

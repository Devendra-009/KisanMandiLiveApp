import { api } from './api';
import { API_ROUTES, MAX_IMAGE_COUNT } from '../config/api';
import { asArray, entityId, normalizePost, normalizeUser, unwrap } from '../utils/normalize';
import type { AppNotification, ChatConversation, ChatMessage, CropPost, Mandi, User } from '../types';

export interface PostPage { posts: CropPost[]; nextPage?: number }
export const reportReasons = ['Fake price', 'Misleading information', 'Wrong crop', 'Spam', 'Other'] as const;
const dataOf = (r: any) => unwrap<any>(r?.data ?? r);
export const contentService = {
  async postPage(params: Record<string, unknown>, signal: AbortSignal): Promise<PostPage> {
    const { data } = await api.get(API_ROUTES.posts.list, { params, signal });
    const page = unwrap<{ posts: unknown[]; pagination: { currentPage: number; totalPages: number } }>(data);
    const meta = page.pagination;
    return { posts: page.posts.map(normalizePost), nextPage: meta.currentPage < meta.totalPages ? meta.currentPage + 1 : undefined };
  },
  async posts(params: Record<string, unknown> = {}): Promise<CropPost[]> {
    const { data } = await api.get(API_ROUTES.posts.list, { params }); return asArray(data).map(normalizePost);
  },
  async myPosts(page: number, signal: AbortSignal): Promise<PostPage> {
    const { data } = await api.get('/posts/mine', { params: { page }, signal });
    const result = unwrap<{ posts: unknown[]; nextPage?: number }>(data);
    return { posts: result.posts.map(normalizePost), nextPage: result.nextPage };
  
  },
  async moderationPost(id: string): Promise<CropPost> {
    const { data } = await api.get('/admin/posts/' + encodeURIComponent(id));
    return normalizePost(unwrap(data));
  },
  async post(id: string): Promise<CropPost> { const { data } = await api.get(API_ROUTES.posts.detail(id)); return normalizePost(dataOf(data)); },
  async createPost(input: { crop?: string; mandi: string; description?: string; price: string; quantity?: string; quality: string; images: Array<{uri:string;name:string;type:string}> }): Promise<CropPost> {
    if (input.images.length > MAX_IMAGE_COUNT) throw new Error(`You can upload up to ${MAX_IMAGE_COUNT} images per post.`);
    const form = new FormData();
    const { images, ...fields } = input;
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined && value !== "") form.append(key, value);
    });
    images.forEach((image) => form.append('images', { uri: image.uri, name: image.name, type: image.type } as any));
    const { data } = await api.post(API_ROUTES.posts.create, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    return normalizePost(dataOf(data));
  },
  async updatePost(id: string, payload: Record<string, unknown>) { const { data } = await api.put(API_ROUTES.posts.update(id), payload); return dataOf(data); },
  async deletePost(id: string) { await api.delete(API_ROUTES.posts.remove(id)); },
  async savedPostIds(): Promise<string[]> {
    const { data } = await api.get(API_ROUTES.posts.saved);
    return asArray(data).map(entityId).filter(Boolean);
  },
  async toggleSave(id: string, wasSaved: boolean): Promise<string[]> {
    const { data } = await (wasSaved ? api.delete(API_ROUTES.posts.save(id)) : api.post(API_ROUTES.posts.save(id)));
    return asArray(unwrap<{ savedPosts: unknown[] }>(data)?.savedPosts).map(entityId).filter(Boolean);
  },
  async reportPost(id: string, reason: typeof reportReasons[number]) { const { data } = await api.post(API_ROUTES.posts.report(id), { reason }); return dataOf(data); },
  async toggleLike(id: string, wasLiked: boolean): Promise<CropPost> {
    const { data } = await (wasLiked ? api.delete(API_ROUTES.posts.like(id)) : api.post(API_ROUTES.posts.like(id)));
    return normalizePost(unwrap(data));
  },
  async comments(id: string) { const { data } = await api.get(API_ROUTES.posts.comments(id)); return asArray(data); },
  async comment(id: string, text: string) { const { data } = await api.post(API_ROUTES.posts.comments(id), { text }); return dataOf(data); },
  async mandis(params: Record<string, unknown> = {}): Promise<Mandi[]> { const { data } = await api.get(API_ROUTES.mandis.list, { params }); return asArray(data); },
  async mandi(id: string): Promise<Mandi> { const { data } = await api.get(API_ROUTES.mandis.detail(id)); return dataOf(data); },
  async crops(params: Record<string, unknown> = {}) { const { data } = await api.get(API_ROUTES.crops.list, { params }); return asArray(data); },
  async followStatus(userId: string): Promise<{ status: string; followersCount: number }> {
    const { data } = await api.get('/follows/status/' + encodeURIComponent(userId));
    return unwrap(data);
  },
  async follow(userId: string): Promise<{ status: string; followersCount: number }> {
    const { data } = await api.post(API_ROUTES.users.follow(userId));
    return unwrap(data);
  },
  async removeFollow(userId: string, requested: boolean) {
    const path = requested ? '/follows/request/' + encodeURIComponent(userId) : API_ROUTES.users.follow(userId);
    await api.delete(path);
  },
  async userProfile(userId: string) { const { data } = await api.get(API_ROUTES.users.profile(userId)); return dataOf(data); },
  async updateProfile(payload: Record<string, unknown>) { const { data } = await api.put(API_ROUTES.users.updateProfile, payload); return dataOf(data); },
  async searchPeople(query: string, signal: AbortSignal): Promise<User[]> {
    const { data } = await api.get('/search', { params: { q: query, type: 'farmer' }, signal });
    return asArray(unwrap<{ farmers: unknown[] }>(data)?.farmers)
      .map(normalizeUser).filter((user): user is User => user !== null);
  },
  async searchChatUsers(query: string, signal: AbortSignal): Promise<User[]> {
    const { data } = await api.get(API_ROUTES.chat.searchUsers, { params: { q: query }, signal });
    return asArray(data).map(normalizeUser).filter((user): user is User => user !== null);
  },
  async conversations(): Promise<ChatConversation[]> {
    const { data } = await api.get(API_ROUTES.chat.conversations);
    return asArray(data).map(item => ({
      ...item, _id: entityId(item.user), otherUser: item.user,
      lastMessage: { ...item.lastMessage, text: item.lastMessage?.message }
    }));
  },
  async messages(userId: string): Promise<ChatMessage[]> {
    const { data } = await api.get(API_ROUTES.chat.messages(userId));
    return asArray(data).map(item => ({ ...item, senderId: entityId(item.sender), text: item.message }));
  },
  async markChatRead(userId: string) { await api.patch(API_ROUTES.chat.read(userId)); },
  async sendMessage(userId: string, text: string) {
    const { data } = await api.post(API_ROUTES.chat.send, { receiver: userId, message: text });
    return dataOf(data);
  },
  async notifications(): Promise<AppNotification[]> { const { data } = await api.get(API_ROUTES.notifications.list); return asArray(data); },
  async readNotification(id: string) { await api.patch(API_ROUTES.notifications.read(id)); },
  async reports() { const { data } = await api.get(API_ROUTES.moderation.reports); return asArray(data); },
  async resolveReport(id: string, status: string) { const { data } = await api.patch(API_ROUTES.moderation.resolveReport(id), { status }); return dataOf(data); }
};

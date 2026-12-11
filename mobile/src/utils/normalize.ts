import type { CropPost, User } from '../types';

export function unwrap<T = any>(payload: any): T {
  let value = payload;
  for (let i = 0; i < 3; i += 1) {
    if (value && typeof value === 'object' && 'data' in value && value.data !== undefined) value = value.data;
    else break;
  }
  return value as T;
}

export function asArray<T = any>(payload: any): T[] {
  const value = unwrap<any>(payload);
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    for (const key of ['items', 'results', 'posts', 'mandis', 'crops', 'users', 'conversations', 'notifications', 'messages']) {
      if (Array.isArray(value[key])) return value[key] as T[];
    }
  }
  return [];
}

export function normalizeUser(input: any): User | null {
  if (!input || typeof input !== 'object') return null;
  const value = input.user ?? input.profile ?? input;
  if (!value || typeof value !== 'object') return null;
  if (!value._id && !value.id) return null;
  return { ...value, _id: value._id ?? value.id, id: value.id ?? value._id,
    name: value.name ?? value.fullName ?? value.username ?? 'KisanMandi User',
    profileImage: value.profileImage ?? value.avatar ?? value.photoURL } as User;
}

export function normalizePost(input: any): CropPost {
  const value = input ?? {};
  return {
    ...value,
    _id: String(value._id ?? value.id ?? `${Date.now()}-${Math.random()}`),
    id: value.id ?? value._id,
    user: normalizeUser(value.farmer ?? value.user ?? value.author ?? value.createdBy) ?? undefined,
    cropName: value.cropName ?? value.crop?.name ?? value.title ?? 'Crop update',
    location: value.location ?? value.mandi?.name,
    locationHi: value.locationHi ?? value.mandi?.nameHi,
    cropNameHi: value.cropNameHi ?? value.crop?.nameHi,
    images: (Array.isArray(value.images) ? value.images : [value.image])
      .map((item: any) => typeof item === 'string' ? item : item?.url)
      .filter((uri: unknown): uri is string => typeof uri === 'string' && Boolean(uri)),
    likes: value.likes ?? value.likesCount ?? 0,
    comments: value.comments ?? value.commentsCount ?? 0,
    liked: Boolean(value.liked ?? value.isLiked)
  } as CropPost;
}

export function entityId(value: any): string {
  return String(value?._id ?? value?.id ?? value ?? '');
}

export function displayName(user?: User | null): string {
  return user?.name ?? user?.fullName ?? user?.username ?? 'Farmer';
}

export function countValue(value: any): number {
  if (Array.isArray(value)) return value.length;
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

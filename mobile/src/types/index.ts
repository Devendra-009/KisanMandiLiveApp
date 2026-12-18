export type UserRole = 'farmer' | 'buyer' | 'admin' | 'moderator' | string;
export interface User {
  _id?: string; id?: string; name?: string; fullName?: string; username?: string; email?: string;
  mobile?: string; phone?: string; role?: UserRole; userType?: UserRole; profileImage?: string;
  avatar?: string; bio?: string; village?: string; city?: string; district?: string; state?: string;
  followers?: number | unknown[]; following?: number | unknown[]; isFollowing?: boolean;
}
export interface CropPost {
  _id: string; id?: string; user?: User; author?: User; userId?: string; cropName?: string; cropNameHi?: string; locationHi?: string;
  title?: string; description?: string; price?: number | string; priceUnit?: string;
  quantity?: number | string; quantityUnit?: string; location?: string; images?: string[];
  likes?: number | unknown[]; comments?: number | unknown[]; liked?: boolean; isLiked?: boolean;
  createdAt?: string; updatedAt?: string; saved?: boolean;
}
export interface Mandi {
  _id: string; id?: string; name: string; nameHi?: string; state?: string; district?: string; city?: string;
  address?: string; crops?: string[]; updatedAt?: string; prices?: Array<{crop: string; price: number; unit?: string; source?: string; updatedAt?: string}>;
}
export interface ChatConversation {
  _id: string; id?: string; participants?: User[]; otherUser?: User; lastMessage?: {text?: string; createdAt?: string};
  unreadCount?: number; updatedAt?: string;
}
export interface ChatMessage { _id?: string; id?: string; senderId?: string; text: string; createdAt?: string; image?: string; }
export interface AppNotification { _id: string; title?: string; message?: string; type?: string; read?: boolean; createdAt?: string; }
export interface ApiEnvelope<T> { success?: boolean; message?: string; data?: T; [key: string]: unknown; }
export type RootStackParamList = {
  MainTabs: undefined; Profile: undefined; MyPosts: undefined; Login: undefined; Register: undefined; ForgotPassword: undefined; MandiDetail: { mandiId: string };
  PostDetail: { postId: string; moderation?: boolean }; UserProfile: { userId: string }; ChatDetail: { conversationId: string; title?: string };
  Notifications: undefined; Settings: undefined; CropDetail: { cropId: string; cropName?: string };
  AdminPanel: undefined; Followers: { userId: string; mode: 'followers' | 'following' };
};
export type MainTabParamList = { Home: undefined; Mandi: undefined; Create: undefined; Chat: undefined; News: undefined };

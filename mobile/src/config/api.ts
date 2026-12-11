/**
 * KisanMandi Live API contract.
 *
 * The route names below are defaults based on the project's described MERN API.
 * If the website backend uses different paths, edit this file only. Keep the
 * mobile UI independent from server route naming.
 */
export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL || 'http://10.0.2.2:5000/api').replace(/\/$/, '');
export const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || API_BASE_URL.replace(/\/api\/?$/, '');

export const API_ROUTES = {
  health: '/health',
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    me: '/auth/me',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    google: '/auth/google'
  },
  posts: {
    list: '/posts',
    saved: '/posts/saved/me',
    detail: (id: string) => `/posts/${encodeURIComponent(id)}`,
    create: '/posts',
    update: (id: string) => `/posts/${encodeURIComponent(id)}`,
    remove: (id: string) => `/posts/${encodeURIComponent(id)}`,
    like: (id: string) => `/posts/${encodeURIComponent(id)}/like`,
    comments: (id: string) => `/comments/posts/${encodeURIComponent(id)}/comments`,
    save: (id: string) => `/posts/${encodeURIComponent(id)}/save`,
    report: (id: string) => `/reports/posts/${encodeURIComponent(id)}`
  },
  crops: { list: '/crops', detail: (id: string) => `/crops/${encodeURIComponent(id)}` },
  mandis: { list: '/mandis', detail: (id: string) => `/mandis/${encodeURIComponent(id)}` },
  users: {
    profile: (id: string) => `/users/profile/${encodeURIComponent(id)}`,
    updateProfile: '/users/profile',
    follow: (id: string) => `/follows/${encodeURIComponent(id)}`,
    followers: (id: string) => `/follows/followers/${encodeURIComponent(id)}`,
    following: (id: string) => `/follows/following/${encodeURIComponent(id)}`
  },
  chat: {
    conversations: '/chats/conversations',
    searchUsers: '/chats/users/search',
    messages: (conversationId: string) => `/chats/conversation/${encodeURIComponent(conversationId)}`,
    send: '/chats/send',
    read: (userId: string) => `/chats/conversation/${encodeURIComponent(userId)}/read`
  },
  notifications: { list: '/notifications', read: (id: string) => `/notifications/${encodeURIComponent(id)}/read` },
  ai: { cropPrediction: '/ai/predict-crop' },
  moderation: { reports: '/admin/reports', resolveReport: (id: string) => `/admin/reports/${encodeURIComponent(id)}/review` },
  admin: { dashboard: '/admin/dashboard', crops: '/admin/crops', mandis: '/admin/mandis' }
} as const;

export const REQUEST_TIMEOUT_MS = 20000;
export const MAX_IMAGE_COUNT = 5;
export const MAX_IMAGE_SIZE_MB = 10;

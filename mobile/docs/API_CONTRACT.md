# Default API contract for mobile client

All paths below are relative to `EXPO_PUBLIC_API_BASE_URL`, which defaults to `http://host:5000/api`. These are **configurable defaults and must be checked against the existing KisanMandi Live Express backend**.

## Authentication

| Method | Default route | Request body | Expected result |
|---|---|---|---|
| POST | `/auth/register` | `name,email,password,mobile,role,state,district` | `token` or `accessToken` and user/profile |
| POST | `/auth/login` | `email,password` | `token` or `accessToken` and user/profile |
| GET | `/auth/me` | Bearer token | Current user |
| POST | `/auth/logout` | Bearer token | Logout acknowledgement (local logout still works offline) |
| POST | `/auth/forgot-password` | `email` | Generic reset-request acknowledgement |
| POST | `/auth/google` | `{ idToken }` | Server verifies Google ID token and returns app JWT + user |

## Posts

| Method | Default route | Purpose |
|---|---|---|
| GET | `/posts` | Feed; sends `sort`, `limit`, optional search/filter params |
| GET | `/posts/:id` | Post detail |
| POST | `/posts` | Create post; multipart fields `cropName`, `description`, `price`, `priceUnit`, optional `quantity`, `location`, repeated `images` |
| PUT | `/posts/:id` | Update post fields |
| DELETE | `/posts/:id` | Delete own post (server must enforce ownership) |
| POST | `/posts/:id/like` | Like/unlike toggle (server-defined) |
| POST | `/posts/:id/comments` | Add comment `{ text }` |
| POST | `/posts/:id/save` | Save/unsave post |
| POST | `/posts/:id/report` | Report with `{ reason }` |

## Crop and mandi discovery

| Method | Default route | Purpose |
|---|---|---|
| GET | `/crops` | Crop catalog |
| GET | `/crops/:id` | Crop details |
| GET | `/mandis` | Mandi list; optional search/filter params |
| GET | `/mandis/:id` | Mandi details and available prices |

## Users and social

| Method | Default route | Purpose |
|---|---|---|
| GET | `/users/:id` | Public profile |
| PUT | `/users/profile` | Update current user profile |
| POST | `/users/:id/follow` | Follow/unfollow toggle |
| GET | `/users/:id/followers` | Followers list |
| GET | `/users/:id/following` | Following list |

## Chat and notifications

| Method | Default route | Purpose |
|---|---|---|
| GET | `/chat/conversations` | Current user's conversation list |
| POST | `/chat/conversations` | Start/open conversation `{ userId }` |
| GET | `/chat/conversations/:id/messages` | Message history |
| POST | `/chat/conversations/:id/messages` | Send text `{ text }` |
| GET | `/notifications` | Notification inbox |
| PATCH | `/notifications/:id/read` | Mark a notification read |
| POST | `/notifications/register-device` | Expo push token `{ token, platform }` (called by push token service) |

Default Socket.IO events:

- Client emits `conversation:join` with `{ conversationId }`.
- Client emits `conversation:leave` with `{ conversationId }`.
- Server emits `message:new` with a message containing `conversationId` or `chatId`.
- Socket authentication passes the JWT as `auth: { token }`.

Change these in `src/services/socket.ts` / `src/screens/ChatDetailScreen.tsx` if the existing server has different names.

## AI tools

| Method | Default route | Payload |
|---|---|---|
| POST | `/ai/assistant` | `{ message, language }` |
| POST | `/ai/price-prediction` | `{ crop, mandi, language }` |
| POST | `/ai/disease-detection` | multipart image field `image` |
| POST | `/ai/crop-prediction` | multipart image field `image` |

The client accepts a string response or an object with `answer`, `response` or `message`. Keep all model/API keys on the server.

## Admin moderation

| Method | Default route | Purpose |
|---|---|---|
| GET | `/admin/reports` | Pending reports |
| PATCH | `/admin/reports/:id` | Update status `{ status: "resolved" }` |

The server must verify the authenticated user's admin/moderator role on every admin endpoint. The client UI is not a security boundary.

## Expected response examples

Login/register:

```json
{
  "success": true,
  "token": "<jwt>",
  "user": { "_id": "user-id", "name": "Farmer Name", "role": "farmer" }
}
```

List endpoints may return an array or a wrapper:

```json
{ "success": true, "data": { "posts": [] } }
```

Use `src/utils/normalize.ts` to add more response wrappers or model-field aliases if your API differs.

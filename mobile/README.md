# KisanMandi Live — Mobile App

A React Native + Expo mobile client for the KisanMandi Live agriculture community. It is designed to use the **same Express/MongoDB backend** as the existing website; it does not create a second database.

> **Integration status:** The original KisanMandi Live backend source was not present in this workspace. The mobile project therefore includes a configurable API adapter with documented default routes, not a verified copy of your private backend contract. Before production use, compare `src/config/api.ts` and `docs/API_CONTRACT.md` with the routes in your Express server. This project cannot guarantee exact compatibility until that comparison is completed.

## Included mobile modules

- Email/password sign-up, login, session restore, logout and forgot-password API call; optional Google ID-token sign-in when OAuth client IDs and a server verification route are configured.
- Secure token storage using Expo SecureStore; bearer token attached to API requests.
- Home feed with recent/popular/following filter choices and local search over loaded results.
- Crop posts with multi-image upload, camera capture, crop name, description, price/unit, quantity and location.
- Post details, likes, comments, native share, save, edit-description and delete-own-post actions, plus reporting.
- Mandi discovery, device-location-based nearby lookup, and mandi detail / crop-price display.
- Public user profiles, follow/unfollow, followers/following lists and start-conversation action.
- Chat inbox and text conversations; Socket.IO listeners for `message:new` and conversation join/leave.
- Notifications inbox and optional Expo push-token registration.
- AI assistant, price-trend request, plant-health image analysis and crop-image identification endpoints.
- Hindi and English interface strings, light/dark preference setting.
- Admin reported-content moderation screen.
- Centralized Axios client, auth header interceptor, timeout, response normalization and human-readable error mapping.

Some items require matching server routes and event names. See the integration checklist below.

## Technology

- Expo SDK 58 / React Native 0.88 / React 19.3
- TypeScript
- React Navigation (native stack + bottom tabs)
- TanStack Query
- Axios
- Zustand
- Expo SecureStore and ImagePicker
- Socket.IO client

## Requirements

- Node.js 22.13 or later is recommended for Expo SDK 58.
- npm 10 or later.
- Android device/emulator or iOS simulator/device.
- Expo Go for quick development previews, or an EAS development/preview build for native push notifications and production testing.

Expo SDK 58 currently targets Android 7+ and iOS 16.4+. No app can support literally every phone or operating-system version; older devices below the supported OS level need an older SDK build and separate testing.

## 1. Install

```bash
cd KisanMandiLiveMobile
npm install
npx expo install --fix
npx expo-doctor
```

`npx expo install --fix` aligns Expo-managed native modules with the selected SDK.

## 2. Configure the backend URL

Copy `.env.example` to `.env` and set the base URL:

```env
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.10:5000/api
EXPO_PUBLIC_SOCKET_URL=http://192.168.1.10:5000
```

Use the actual LAN IP address of the computer running the backend. **Do not use `localhost` on a physical phone** because `localhost` points to the phone itself.

Common examples:

| Runtime | API base URL example |
|---|---|
| Android emulator | `http://10.0.2.2:5000/api` |
| iOS simulator | `http://127.0.0.1:5000/api` |
| Physical Android/iPhone on same Wi-Fi | `http://192.168.x.x:5000/api` |
| Deployed backend | `https://your-api-domain.example/api` |

The socket URL normally uses the same host but **without** the `/api` prefix. Make sure the phone and computer are on the same Wi-Fi for LAN testing, and that the firewall allows the backend port. Use HTTPS for deployed environments.

## 3. Match API routes and payloads

Open `src/config/api.ts`. This is the single route map. The default assumptions are documented in `docs/API_CONTRACT.md`.

The login/register adapter accepts a response containing one of `token`, `accessToken` or `jwt`, plus a user/profile object. If your server returns another shape, edit `parseAuth()` in `src/services/auth.ts`.

Post creation sends `multipart/form-data` with the image field name `images`. If your Multer route expects `images[]`, `photos`, `image`, or another name, change the single append line in `src/services/content.ts`.

For API responses, list endpoints can return arrays directly or common wrappers such as `{ data: [...] }`, `{ posts: [...] }`, `{ results: [...] }` or `{ items: [...] }`. Extend `src/utils/normalize.ts` if your server uses another response shape.

## 4. Start the app

```bash
npx expo start
```

Scan the QR code with Expo Go (same SDK-compatible Expo Go version) or press `a` for Android emulator. For native modules such as push notifications, validate with an EAS development build as well.

## 5. Build an Android APK

First link the project to your Expo account and replace the placeholder EAS project ID in `app.json`:

```bash
npx eas-cli login
npx eas-cli init
npx eas-cli build -p android --profile preview
```

The `preview` profile in `eas.json` requests an APK. Use the `production` profile for store distribution. For iOS, use `npx eas-cli build -p ios --profile production` after configuring the Apple app identifiers and credentials.

## Important mobile integration notes

1. The website and mobile client must call the same backend. Do not fork or duplicate MongoDB collections for mobile.
2. The API defaults are assumptions, not verified routes. Compare every path in `src/config/api.ts` with the actual Express route mounts.
3. The chat screen uses the default Socket.IO events `conversation:join`, `conversation:leave`, and `message:new`. Change them if the web server emits different event names or payload fields.
4. Google sign-in (optional) requires platform OAuth client IDs in `.env` and a backend `/auth/google` route that verifies the ID token.
5. Push-token registration posts to `/notifications/register-device`. Implement that route server-side or remove the call from `src/services/pushNotifications.ts`.
6. AI tools call `/ai/assistant`, `/ai/price-prediction`, `/ai/disease-detection` and `/ai/crop-prediction`. These screens require working AI endpoints and valid server-side API keys.
7. Forgot password calls `/auth/forgot-password`; the mobile UI does not send email itself. Your backend must own email delivery and token validation.
8. Admin APIs must enforce admin roles on the server. Hiding admin navigation in the app is not authorization.
9. Crop-price entries must expose the source and update time. Do not label farmer-submitted prices as verified government mandi rates.
10. No real market price, AI output, or account data is hard-coded as production data.
11. The app's image upload route uses `images` as the multipart field and expects the backend to return image URLs in the saved post.

## Error handling

`src/services/api.ts` centralizes request timeout, bearer-token attachment and Axios errors. `src/utils/errors.ts` maps offline, timeout, 401, 403, 404 and 5xx failures to readable messages. Each data screen shows loading, error/retry and empty states. Logout clears local credentials even if the server is unreachable.

A backend Express error middleware example is provided in `docs/express-error-middleware.example.js`. It is a reference only; do not replace your existing middleware without checking its behavior and route-specific validation.

## Validation status

Static syntax, relative-import, JSON-configuration, and Express-middleware checks passed in the project workspace. Dependencies could not be installed here, so a full TypeScript type-check, Expo bundling, native Android/iOS build, and live backend/device tests have **not** been completed. See `docs/VALIDATION_REPORT.md` for the exact scope. Do not treat this ZIP as a certified error-free production build.

## Suggested pre-release checks

- Verify login, registration, logout and `/auth/me` on the real backend.
- Verify multipart upload field names and Cloudinary URL response shape.
- Verify post like, comment, save, edit, delete and report routes.
- Verify follow/follower endpoints and public-post visibility rules.
- Verify mandi price source / units / timestamps.
- Verify chat conversation creation, Socket.IO authentication, rooms and event names.
- Verify notification permission and Expo push token registration on a real device.
- Verify each AI endpoint has safe rate limits, input limits and server-side secrets.
- Verify admin authorization at the API layer.
- Test Android small screen, large screen, poor network, expired token, airplane mode and denied photo permissions.

## Project structure

```text
KisanMandiLiveMobile/
├── App.tsx
├── app.json
├── package.json
├── eas.json
├── .env.example
├── src/
│   ├── components/       # Common UI and post card
│   ├── config/           # Central API route configuration
│   ├── i18n/             # English and Hindi strings
│   ├── screens/          # Auth, tabs, details, AI and admin
│   ├── services/         # API, auth, content, socket and push
│   ├── stores/           # Auth and preferences state
│   ├── types/            # App types and navigation params
│   └── utils/            # Response and error normalization
└── docs/
    ├── API_CONTRACT.md
    └── express-error-middleware.example.js
```

# Kisan Mandi Live web and Android

The web client and shared Express server are in web. The Expo Android source is in mobile.

## Run locally

1. Copy each project's existing .env to its corresponding folder (web/server, web/client, mobile). If setting up from scratch, use each folder's .env.example. The archive excludes real environment files and credentials.
2. In web/server, run npm ci and npm run dev. The default API base URL is http://localhost:5000/api. Keep the existing database settings and JWT secret if reusing the same database and sessions.
3. In web/client, run npm ci and npm run dev. Point VITE_API_URL and VITE_SOCKET_URL at that server and include the web origin in the server's CLIENT_URLS.
4. In mobile, run npm ci and npm run android with Android Studio and a configured emulator or device. Set EXPO_PUBLIC_API_BASE_URL and EXPO_PUBLIC_SOCKET_URL to the same backend. Use 10.0.2.2 for the Android emulator or your PC's LAN IP for a physical phone on the same Wi-Fi. Use HTTPS for the deployed backend.
5. For Google sign-in, use matching Google OAuth client IDs. Set GOOGLE_CLIENT_ID for web, and add the approved mobile audience IDs to GOOGLE_MOBILE_CLIENT_IDS on the server. Configure the corresponding EXPO_PUBLIC_GOOGLE_*_CLIENT_ID on mobile.

## API coverage

The mobile app uses the existing crop-prediction endpoint. Password reset, AI chat, price prediction, plant-health diagnosis, and device push delivery need corresponding server features before they can be enabled. In-app notifications use the existing notifications API.

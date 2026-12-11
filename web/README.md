# Kisan Mandi Live — Final Upgrade

Kisan Mandi Live is a MERN social marketplace for farmers, buyers and mandi discovery. This build keeps the existing architecture and fixes the authentication, AI routing, chat UI, search history and appearance issues shown in the supplied screenshots.

## Included

- Email-or-phone/password authentication and Google Sign-In
- JWT session in an HTTP-only cookie (no browser token storage)
- Public feed browsing without requiring a follow
- Crop/mandi filters and multi-image Instagram-style post carousel
- Likes, saves, comments, follows/unfollows, notifications and reports
- Realtime Socket.IO direct chat with online presence, typing indicator and unread counts
- Search for farmers, crops and mandis with debounced requests
- Recent searches saved only after an intentional submit; character-by-character history is no longer stored
- AI Crop Studio: image-based crop analysis plus observed price direction from active Kisan Mandi listings
- Admin dashboard with moderation and crop/mandi catalog management
- English/Hindi user-language field
- Working light/dark appearance mode and compact feed preference

## Local setup

Use Node 20+ (Node 22 is recommended for this project).

### Backend

```powershell
cd server
npm install
npm run dev
```

### Frontend

```powershell
cd client
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and the API on `http://localhost:5000` by default.

For production, follow [docs/PRODUCTION.md](docs/PRODUCTION.md). It includes backup, staging, monitoring, migration and rollback steps.

## Environment variables

Copy the examples:

```text
server/.env.example  -> server/.env
client/.env.example  -> client/.env
```

### Google Sign-In

Create a Web application OAuth client in Google Cloud. Add this exact JavaScript origin for local development:

```text
http://localhost:5173
```

Put the same client ID in both:

```env
# client/.env
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com
```

```env
# server/.env
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com
```

Do not put a Google client secret in the frontend.

### OpenAI AI feature

Create an API key on the OpenAI API Platform and put it **only** in `server/.env`:

```env
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
AI_MODEL=gpt-5.6-luna
```

Never put `OPENAI_API_KEY` in `client/.env` or expose it in React/browser code.

The AI page also works without the key: image analysis shows a configuration message, while the listing-based market statistics continue to work.

## MongoDB language-index fix

The user profile supports `English` and `Hindi`. The MongoDB text index is deliberately configured with `_textLanguage` as its override field, so the user's application-language setting is not interpreted as a MongoDB text-search language.

In development startup, the backend also replaces the legacy `fullName_text` index automatically.

## AI behavior

The image feature is vision-based. It returns a likely crop, confidence estimate, visible observations and practical next steps. It is intentionally phrased as decision support rather than a guaranteed crop/disease diagnosis.

The price card is calculated from active Kisan Mandi post listings. It compares two recent groups of observations and labels the direction as increasing, decreasing or stable. It is not an official mandi price feed or a guaranteed future forecast.

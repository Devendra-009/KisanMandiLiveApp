# Kisan Mandi Live — AI Setup

## 1. Create an OpenAI API key

Use the OpenAI API Keys page:

https://platform.openai.com/api-keys

Create a new secret key and copy it once. Never put this key in the React client and never commit it to GitHub.

## 2. Add it to the backend only

Open:

`server/.env`

Add:

```env
OPENAI_API_KEY=your_real_openai_api_key
AI_MODEL=gpt-5.6-luna
```

Do NOT add `OPENAI_API_KEY` to `client/.env` or any `VITE_` variable.

## 3. API billing

ChatGPT subscriptions and API billing are separate. Paid API usage requires API billing/credits on the OpenAI API platform.

## 4. Restart the backend

```powershell
cd server
npm run dev
```

## 5. Test AI

Open `/ai-crop`, choose a JPG or PNG crop photo (5 MB max), and click **Analyze crop photo**.

The backend exposes:

- `GET /api/ai/status`
- `GET /api/ai/crop/:cropId`
- `POST /api/ai/predict-crop`

The AI page also works without an API key: market statistics can still be calculated from Kisan Mandi listings, while image prediction returns a clear configuration message.

## Google Sign-In

Google Sign-In requires a Web application OAuth Client ID. Put the same client ID in:

```env
# client/.env
VITE_GOOGLE_CLIENT_ID=...
```

and:

```env
# server/.env
GOOGLE_CLIENT_ID=...
```

In Google Cloud, add this exact authorized JavaScript origin for local development:

`http://localhost:5173`

Do not add a trailing slash. Restart Vite after changing `client/.env`.

# Production deployment checklist

## Before deployment

1. Create a separate staging database and production database. Copy `server/.env.production.example` to the deployment secret store; never commit `.env` files.
2. Generate a random `JWT_SECRET` of at least 32 characters. Configure `CLIENT_URLS` with only the exact HTTPS frontend origins.
3. Configure MongoDB network access, a least-privileged database user, automated daily backups, and a restore test. The app creates indexes through Mongoose; run the service against staging before production to allow new indexes to build.
4. Configure Cloudinary only if uploads will use it. Configure Google and OpenAI only when their features are needed. Google requires the exact frontend HTTPS origin; OpenAI is server-only.
5. Deploy behind HTTPS with secure cookies enabled. Do not expose MongoDB or the API server's private port publicly.

## Release procedure

1. Run `npm ci` and `npm test` in `server`, then `npm ci`, `npm run lint`, and `npm run build` in `client`.
2. Deploy the same commit to staging. Check `GET /api/health` and `GET /api/ready`, then verify login, a protected write, upload, chat, and an administrator action.
3. Take a verified database backup immediately before the production migration/release.
4. Release using an immutable build artifact and monitor structured error logs, latency, rate-limit events, health probes, and the database connection pool.

## Rollback

Keep the previous frontend and API artifact available. If the release is unhealthy, route traffic back to the previous artifact, then restore data only from the confirmed pre-release backup if a migration or data corruption requires it. Do not roll back data casually: test the restore in staging first.

## Operational notes

- `/api/health` is a liveness endpoint; `/api/ready` is a lightweight readiness endpoint. Wire both into the platform monitor.
- Logs include a response `X-Request-Id`; use it to correlate user reports with server errors.
- AI market direction is calculated from platform listings, not an official mandi feed. It must remain labelled as an estimate until a licensed/official provider is integrated.
- The image AI feature is decision support, not disease diagnosis. Review its output and direct users to local agricultural experts for field confirmation.

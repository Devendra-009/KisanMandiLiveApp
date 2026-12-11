# Verification report

Date: 2026-11-21

## Passed in this package

- `server/npm test`: 3 automated security-contract tests passed.
- JavaScript syntax check completed for every file under `server/src`.
- Verified that browser API code no longer stores or reads an authentication token from `localStorage`.
- Verified source-level wiring for origin checks, sign-in throttling, and AI throttling.

## Not run in this environment

- Client lint/build: dependencies were not present and the package registry was unreachable from this environment (`ENOTCACHED` / DNS unavailable). Run `npm ci`, `npm run lint`, and `npm run build` on a connected machine or in GitHub Actions.
- Full API/database, Socket.IO, Cloudinary, Google Identity, OpenAI, and browser end-to-end tests: these require the recipient's external credentials and/or a deployed MongoDB instance. No credentials were invented or embedded.

## Required pre-production acceptance checks

1. Start a staging MongoDB database and run both applications with staging environment values.
2. Verify registration and sign-in by email and by phone; confirm the browser has no auth token in local storage.
3. Verify Google sign-in only after configuring an authorized Google web origin.
4. Verify a multi-image post, upload limits, chat delivery/read receipts, notifications, follow/unfollow, report moderation, and audit-log visibility with separate accounts.
5. Verify AI image analysis and labelled price uncertainty only after adding a server-side OpenAI key; verify price provider/source language before presenting trends as market data.
6. Complete the deployment checklist in `docs/PRODUCTION.md`, including backup and rollback rehearsal.

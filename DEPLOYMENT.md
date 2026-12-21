# Deployment Guide

CyberKavach supports two deployment topologies:

1. **Full-Stack Deployment (Express + Vite SPA + Server-Side Gemini Proxy)** — recommended for full AI explanations, multilingual report translation, and on-demand UI catalog localization.
2. **Static Local-Only Deployment (GitHub Pages)** — zero-backend static frontend that enforces Local-Only heuristic scanning (`vite build --mode pages`).

---

## 1. Full-Stack Deployment (Node.js / Cloud Run / Express)

### Prerequisites
- Node.js 22+ and Bun / npm
- A Google Gemini API key (`GEMINI_API_KEY`) kept **strictly server-side**
- Firebase project configuration (`firebase-applet-config.json`)

### Environment Configuration

Copy `.env.example` to `.env` (or configure secrets in your hosting provider):

- `GEMINI_API_KEY`: Required for `/api/analyze` and `/api/translate`. Never expose in `VITE_*` variables.
- `APP_URL`: Canonical origin URL (for example, `https://cyberkavach.example.com`) used for CORS allowlisting.
- `CORS_ALLOWED_ORIGINS`: Optional comma-separated extra trusted origins.
- `REQUIRE_AUTH_FOR_AI`: true by default in production; never turn off on a public deployment unless a separate authenticated quota gateway protects the API.
- `TRUST_PROXY`: Express trust proxy setting (`0` for direct hosting, `1` behind one verified reverse proxy). Ensure the last trusted proxy sanitizes forwarding headers and direct backend access is blocked.
- Configure Firebase Admin ADC (service identity/credentials, never in the ZIP) for production revoked-token checks.
- `PORT`: Listening port (defaults to `3000`).

### Build & Start

```bash
bun install --frozen-lockfile
npm run lint
npm run test
npm run lint:rules
npm run build
NODE_ENV=production npm start
```

---

## 2. Static Local-Only Deployment (GitHub Pages)

1. Push repository changes to `main` (GitHub Actions workflow `.github/workflows/ci.yml` verifies TypeScript types, unit/API tests, rules lint, and dual production builds automatically).
2. Under repository **Settings → Pages**, configure GitHub Actions (or upload the `dist-pages/` artifact from `npm run build:pages`).
3. Note on Pages mode:
   - Locks `localOnlyMode: true` for the entire static deployment so scan, translation, and history workflows remain strictly on-device.
   - `/api/analyze` and `/api/translate` are unavailable without an Express backend; deterministic URL/SMS/QR heuristics, PII masking, static English/Tamil UI catalogs, and downloadable offline HTML demo all run locally in browser.
   - Authentication and cloud sync are intentionally disabled on Pages. Use the full-stack build for online functionality.

---

## 3. Firebase Rules, Indexes & Role-Based Admin Setup

1. Deploy `firestore.rules` and `firestore.indexes.json` via `firebase.json`:
   ```bash
   npx firebase-tools@14.27.0 deploy --only firestore
   ```
2. Add your moderator UID document in Cloud Firestore:
   - Collection: `admins`
   - Document ID: `<VERIFIED_FIREBASE_UID>`
   - Body: `{ "role": "admin" }`
3. Run the Firestore Emulator Rules Suite locally or in CI (requires Java 21 JRE):
   ```bash
   npm run test:rules
   ```

## 4. Release gate for public deployments

- Verify actual Firebase project, authorized domains, correct database/index/rules deployment, sign-in methods and billing/quota alerts. The shipped Web config identifies the original project; it is not an Admin credential. Restrict it to required Firebase APIs and domains. Do not enable Gemini on that key.
- Set APP_URL to the exact HTTPS origin before starting; add only trusted cross-origin frontends. Direct browser/server requests without Origin are not authenticated by CORS.
- Configure separate server-only Gemini credentials, billing/usage limits and test the enabled models with synthetic content.
- Use HTTPS, a shared/distributed rate-limit store or ingress quotas for more than one replica, and platform-level request/concurrency limits. Reverse-proxy compression for hashed frontend assets is recommended. Never cache private API responses.
- Moderate all public reports for private data and abuse; Firestore schemas do not enforce natural-language anonymization.
- Run `npm run verify`, `npm run test:rules`, `npm run test:e2e` and `npm audit` in the deployment pipeline. Validate real Google/email login, revocation, cloud history writes/deletes, moderation and Gemini response quality on your own staging configuration before launching.

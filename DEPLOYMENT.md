# Deployment Guide

CyberKavach supports two deployment topologies:

1. **Full-Stack Deployment (Express + Vite SPA + Server-Side Gemini Proxy)** — recommended for full AI explanations, multilingual report translation, and on-demand UI catalog localization.
2. **Static Local-Only Deployment (GitHub Pages)** — zero-backend static frontend that defaults to Local-Only heuristic scanning (`vite build --mode pages`).

---

## 1. Full-Stack Deployment (Node.js / Cloud Run / Express)

### Prerequisites
- Node.js 20+ (tested on Node 22) and Bun or npm
- A Google Gemini API key (`GEMINI_API_KEY`) kept **strictly server-side**
- Firebase project configuration (`firebase-applet-config.json`)

### Environment Configuration

Copy `.env.example` to `.env` (or configure secrets in your hosting provider):

- `GEMINI_API_KEY`: Required for `/api/analyze` and `/api/translate`. Never expose in `VITE_*` variables.
- `APP_URL`: Canonical origin URL (for example, `https://cyberkavach.example.com`) used for CORS allowlisting.
- `CORS_ALLOWED_ORIGINS`: Optional comma-separated extra trusted origins.
- `REQUIRE_AUTH_FOR_AI`: Set to `true` in public multi-tenant deployments to require a verified Firebase Bearer ID token on AI endpoints.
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
   - Forces `localOnlyMode: true` on initialization so scan, translation, and history workflows remain strictly on-device.
   - `/api/analyze` and `/api/translate` are unavailable without an Express backend; deterministic URL/SMS/QR heuristics, PII masking, static English/Tamil UI catalogs, and downloadable offline HTML demo all run locally in browser.
   - If enabling optional Firebase Auth/Firestore Cloud Sync from Pages, add your Pages hostname (e.g. `https://<owner>.github.io`) under **Firebase Console → Authentication → Settings → Authorized domains** and restrict your Firebase Web API key HTTP referrers in Google Cloud Console.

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

# CyberKavach

**Your shield against online scams.** — A privacy-first digital fraud detection and prevention platform protecting students, senior citizens, and everyday internet users from phishing links, scam SMS/WhatsApp messages, and fraudulent UPI/QR codes with deterministic safety heuristics and plain-language multilingual warnings.

---

## Key Capabilities

- **Instant Smart Check (`Overview`)**: Automatically detects whether pasted input is a website URL, UPI/QR payment payload, or SMS/WhatsApp text and routes it directly to the right inspector with a 0 ms deterministic local verdict before optional AI enrichment completes.
- **Link Checker**: Flags dangerous schemes (`javascript:`, `data:`, `intent:`, `file:`), lookalike bank/brand domains, punycode & Unicode homographs, zero-width obfuscation, open-redirect URLs, risky TLDs, shortened links, raw IP hosts, and unencrypted HTTP login links without ever visiting or fetching the target URL.
- **Message Checker**: Inspects SMS, WhatsApp, and email text across common Indian scam patterns (KYC urgency, UPI collect fraud, fake job offers, parcel scams, lottery lures) while automatically masking personal details (OTPs, PINs, phone numbers, emails, Aadhaar, PAN, UPI IDs, payment card numbers, and regional-language numerals across 11 Unicode scripts) on both client and server.
- **QR Code Safety**: Decodes uploaded QR images or live camera frames directly in the browser via `jsQR` without opening destinations or initiating payments, validating UPI `pa`/`am`/`cu` fields and catching fraudulent refund/collect traps (without letting merchant category codes suppress risk).
- **Full Multilingual Experience**:
  - **57 UI languages across 6 regional groups** (India & South Asia, Europe, Middle East, East Asia, Southeast Asia, Africa) with native-script labels, search & region filtering, automatic browser-language detection, `localStorage` persistence, and RTL (`dir="rtl"`) support for Arabic, Urdu, Hebrew, Persian, Sindhi, and Kashmiri.
  - **Instant static catalogs** (`src/data/en.ts`, `src/data/ta.ts`) for English and Tamil that work offline, plus on-demand `/api/translate` (`mode: "ui"`) catalog translation in 60-key batched JSON requests cached by catalog hash.
  - **115 translation languages across 7 world regions** in **Language Translate** for suspicious messages, full threat reports (`mode: "report"`), dynamic Community Watch advisories (`mode: "advisories"`), and interactive guide walkthroughs (`mode: "guide"`), preserving `[REDACTED_*]` tokens, `{placeholders}`, `OTP`, `PIN`, `UPI`, `KYC`, `QR`, `URL`, `1930`, and `cybercrime.gov.in`.
- **Awareness & Recent Reports (`Community Watch`)**: Interactive *"Spot the Scam"* examples and searchable regional scam advisories backed by Firebase Authentication and Cloud Firestore with anonymized reporter labels, deduplicated indicator hashes, pending-report isolation, and `/admins/{uid}` role-based moderation.
- **Accessibility & Offline Protection**:
  - Light & Dark themes, Larger Text (`Text+`) toggle, High-Contrast mode, keyboard navigation, text-to-speech report playback, and screen-reader announcements.
  - **Local-Only Mode** for 100% on-device heuristic scanning with localized verdicts, red flags, and next steps when offline or unauthenticated.
  - **How to Use** interactive architecture diagram, FAQ, and **Portable Offline Demo (`.html`)** downloadable for offline workshops and demos.

---

## Architecture Overview

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons | Multi-module workbench, client-side QR decoding (`jsQR`), optimistic 0 ms heuristic previews, multilingual UI (`57` UI languages / `115` translator targets) |
| **Privacy & Heuristics** | Shared TypeScript engine (`src/utils/threatEngine.ts`, `src/utils/privacy.ts`) | Deterministic risk scoring (`0–100`), scheme/homograph/UPI checks, and automatic client/server PII + regional-digit redaction |
| **Localization** | `src/data/en.ts`, `src/data/ta.ts`, `src/data/uiBundle.ts`, `src/data/guideBundle.ts` | Static English/Tamil catalogs, hash-versioned UI caching, localized offline verdicts, error notices, and RTL direction handling |
| **Backend API** | Express (`server.ts`, port `3000`), Helmet, Rate Limiting, `firebase-admin/auth`, `@google/genai` | Server-side Gemini proxy with strict CORS, CSP, payload caps, ID token verification, prompt-injection delimiting, and AI floor enforcement |
| **Auth & Database** | Firebase Authentication & Cloud Firestore (`firestore.rules`) | Google, Email/Password, and Anonymous Guest sessions; redacted private scan/translation history (with single & bulk delete) & RBAC-moderated Community Watch |

---

## Getting Started

### Prerequisites

- **Node.js 22+** (tested on Node 22.24.0)
- **Bun** (`bun.lock` is the authoritative lockfile)
- **Java 21 JRE** (optional, required only for running the local Firebase Firestore Emulator suite)

### Installation

```bash
bun install --frozen-lockfile
```

### Environment Variables

Copy `.env.example` to `.env` and fill in values as needed:

```bash
cp .env.example .env
```

- `GEMINI_API_KEY`: Server-side Gemini API key used exclusively by `server.ts` (`/api/analyze` and `/api/translate`). Never expose this in `VITE_*` variables.
- `APP_URL` / `CORS_ALLOWED_ORIGINS`: Allowed origins for strict Express CORS enforcement.
- `REQUIRE_AUTH_FOR_AI`: Defaults to true in production. Keep true for public deployments. Configure Firebase Admin Application Default Credentials for production token revocation checks.
- `TRUST_PROXY`: Express trust proxy setting (`0` for direct hosting, `1` behind one verified reverse proxy, `false`, `true`, or subnet).
- `PORT`: Server port (defaults to `3000`).

### Run Locally

```bash
npm run dev
```

The development server listens on **http://localhost:3000**, serving both the Express API routes and the Vite React frontend.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite full-stack development server on port `3000` |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run build:pages` | Builds the static GitHub Pages bundle into `dist-pages/` (enforces Local-Only scanning mode) |
| `npm start` | Serves the production build via `node --import tsx server.ts` with NODE_ENV=production |
| `npm run lint` | Runs strict TypeScript type checking (`tsc --noEmit`) |
| `npm run lint:rules` | Lints Cloud Firestore security rules (`eslint firestore.rules`) |
| `npm run test` | Runs all unit, security, privacy, and HTTP API tests (`node --import tsx --test src/utils/*.test.ts`) |
| `npm run test:rules` | Executes `firestore.rules.test.ts` inside Firebase Firestore Emulator (requires Java 21 JRE) |
| `npm run test:e2e` | Desktop/mobile browser smoke tests on the local-only build (run `npx playwright install chromium` first) |
| `npm run verify` | Runs type check, rules lint, unit/API tests, and both production builds |

---

## API Endpoints (`server.ts` & `src/serverApp.ts`)

- `GET /api/health` — Returns `{ "status": "ok", "service": "CyberKavach", "requireAuthForAi": boolean }` for liveness checks.
- `GET /api/auth/session` — Verifies Firebase Bearer ID token (`401` on missing/invalid) and resolves `/admins/{uid}` role metadata cleanly.
- `POST /api/admin/moderate` — Rate-limited, role-verified endpoint updating Community Watch moderation state via verified caller token.
- `GET /api/offline-demo` — Serves a self-contained downloadable HTML demo (`CYBERKAVACH_Offline_Demo.html`).
- `POST /api/analyze` — Redacts PII (including UPI VPAs and regional digits), runs deterministic heuristics, validates Gemini JSON outputs inside `<untrusted_input>` bounds, and preserves heuristic safety floors.
- `POST /api/translate` — Translates suspicious messages (`mode: "text"`), threat reports (`mode: "report"`), dynamic Community Watch advisories (`mode: "advisories"`), How to Use walkthroughs (`mode: "guide"`), or the full UI catalog (`mode: "ui"`, chunked into 60-key batches and cached by catalog hash) while preserving `[REDACTED_*]` tokens, protected security acronyms, and `{placeholders}`.

---

## Documentation & Governance

- [`FINAL_REVIEW.md`](./FINAL_REVIEW.md) — Severity-ranked engineering & security audit report and readiness checklist
- [`SECURITY.md`](./SECURITY.md) — Trust boundaries, PII redaction model, RBAC admin registry setup, and disclosure guide
- [`DEPLOYMENT.md`](./DEPLOYMENT.md) — Full-stack Express & GitHub Pages Local-Only deployment checklists
- [`CHANGELOG.md`](./CHANGELOG.md) — Security, privacy, threat-engine, performance, and Firebase hardening changelog
- [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) — Automated type checking, unit/API tests, rules lint, emulator tests, and dual builds

## Release 1.1 security and privacy behavior

See `SECURITY_AUDIT.md` and `DEPLOYMENT.md` for the review, verification results and remaining deployment checks. Local history is now account-scoped; it is not automatically uploaded when a user signs in or exits Local-Only Mode. Existing shared v1 history remains on the device but is intentionally not imported or displayed. Clear old browser site data manually if no longer needed (this also signs you out). Local storage is not encrypted or a security boundary against someone with access to the browser profile. Redaction is best-effort, not guaranteed anonymization.

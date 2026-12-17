# CYBERKAVACH

**Detect. Defend. Stay Secure.** — A privacy-first AI digital fraud detection and prevention platform protecting individuals from phishing URLs, scam messages, fraudulent QR codes, and digital payment scams with plain-language multilingual safety warnings.

---

## Key Capabilities

- **Instant Smart Check (`Overview`)**: Automatically detects whether pasted input is a website URL, UPI/QR payment payload, or SMS/WhatsApp text and routes it directly to the right inspector with a 0 ms deterministic local verdict before AI enrichment completes.
- **Scam Messages Analyzer**: Inspects SMS, WhatsApp, and email text for fake KYC urgency, impersonation, OTP traps, and social engineering while automatically masking sensitive personal information (OTPs, phone numbers, emails, Aadhaar, PAN, and payment card numbers).
- **Phishing URL Scanner**: Flags lookalike domains, punycode/IDN tricks, suspicious TLDs, raw IP hosts, and unencrypted credential links without ever visiting the target website.
- **Safe QR Code & UPI Inspector**: Decodes uploaded QR images or live camera frames inside the browser via `jsQR` without opening destinations, detecting malicious links and fraudulent `upi://pay` refund/collect requests.
- **Multilingual Safety & Translator**:
  - **57 UI languages** across 6 regional groups (including RTL layout support).
  - **115 translation languages** across 7 world regions to translate suspicious messages or full threat reports with automatic PII preservation.
- **Community Watch**: Search regional scam advisories, report newly spotted fraud indicators (automatically PII-masked before saving), and confirm sightings backed by Firebase Authentication and Cloud Firestore.
- **Built-in Accessibility & Offline Support**:
  - Light & Dark themes, Larger Text (`Text+`) toggle, High-Contrast mode, keyboard navigation, and screen-reader announcements.
  - **Local-Only Mode** for 100% on-device heuristic scanning with zero external AI calls.
  - **How to Use** interactive onboarding guide and architecture diagram.
  - **Portable Offline Demo (`.html`)** downloadable directly from the footer or How to Use guide for offline demos and workshops.

---

## Architecture Overview

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons | Multi-module workbench, client-side QR decoding (`jsQR`), optimistic 0 ms heuristic previews, accessible controls |
| **Privacy & Heuristics** | Shared TypeScript rules (`src/utils/threatEngine.ts`, `src/utils/privacy.ts`) | Deterministic risk scoring (0–100) and automatic PII redaction across both browser and server |
| **Backend API** | Express (`server.ts`, port `3000`) + `@google/genai` | Server-side AI proxy (`/api/analyze`, `/api/translate`), `/api/offline-demo` generator, and `/api/health` |
| **Auth & Database** | Firebase Authentication & Cloud Firestore (`firestore.rules`) | Google, Email/Password, and Anonymous Guest sessions; redacted scan history & Community Watch advisories |

---

## Getting Started

### Prerequisites

- **Node.js** (v20+ recommended; tested on Node v22)
- **npm** or **bun**

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your values as needed:

```bash
cp .env.example .env
```

- `GEMINI_API_KEY`: Server-side Gemini API key used exclusively by `server.ts` (`/api/analyze` and `/api/translate`). Never expose this in `VITE_*` variables.
- `APP_URL`: Public URL where the app is hosted (used by Express for self-referential metadata).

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
| `npm run build:pages` | Builds the static GitHub Pages bundle (defaults to Local-Only scanning mode) |
| `npm start` | Serves the production build via `node server.ts` |
| `npm run lint` | Runs strict TypeScript type checking (`tsc --noEmit`) |
| `npm run test` | Runs the unit test suite (`tsx --test src/utils/*.test.ts`) |
| `npx eslint firestore.rules` | Lints Cloud Firestore security rules |

---

## API Endpoints (`server.ts`)

- `GET /api/health` — Returns `{ "status": "ok" }` for liveness checks.
- `GET /api/offline-demo` — Serves a self-contained downloadable HTML demo (`CYBERKAVACH_Offline_Demo.html`).
- `POST /api/analyze` — Redacts PII, runs deterministic heuristics, and requests structured multilingual AI explanations. Falls back to heuristic metadata if `GEMINI_API_KEY` is unconfigured.
- `POST /api/translate` — Translates suspicious messages (`mode: "text"`), threat reports (`mode: "report"`), dynamic Community Watch advisories (`mode: "advisories"`), How to Use walkthroughs (`mode: "guide"`), or the full UI catalog (`mode: "ui"`, chunked into 60-key batches and cached by catalog hash) while preserving `[REDACTED_*]` tokens and `{placeholders}`.

---

## Project Structure

```text
.
├── server.ts                  # Express server, Vite middleware, and Gemini API proxy routes
├── firestore.rules            # Cloud Firestore security rules
├── firebase-blueprint.json    # Firestore collection schema blueprint
├── firebase-applet-config.json
├── public/                    # Static icons and prebuilt offline demo HTML asset
├── src/
│   ├── App.tsx                # Main shell, navigation, preferences, and module routing
│   ├── components/            # Scanner views, Community Watch, Translator, How to Use, Auth UI
│   ├── context/               # Firebase Auth state & sign-in modal lifecycle
│   ├── data/                  # Translated UI catalogs and curated demo samples
│   ├── lib/                   # Firebase client SDK initialization
│   ├── services/              # API & Firestore service wrappers
│   ├── types/                 # Shared TypeScript interfaces
│   └── utils/                 # Threat engine, PII masking, offline demo builder, helpers & tests
├── DEPLOYMENT.md              # GitHub Pages static deployment & security checklist
└── package.json
```

---

## Deployment Notes

- **Full-Stack Hosting**: Build the client (`npm run build`) and run `npm start` (`node server.ts`) with `NODE_ENV=production` and `GEMINI_API_KEY` set in the server environment.
- **Static Hosting (GitHub Pages)**: See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for instructions on building with `npm run build:pages`, configuring Firebase authorized domains, and security considerations.

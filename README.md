# CyberKavach

**Your shield against online scams.** — A privacy-first AI digital fraud detection and prevention platform protecting students, senior citizens, and everyday internet users from phishing links, scam SMS/WhatsApp messages, and fraudulent UPI/QR codes with plain-language multilingual safety warnings.

---

## Key Capabilities

- **Instant Smart Check (`Overview`)**: Automatically detects whether pasted input is a website URL, UPI/QR payment payload, or SMS/WhatsApp text and routes it directly to the right inspector with a 0 ms deterministic local verdict before AI enrichment completes.
- **Link Checker**: Flags lookalike bank/brand domains, punycode/IDN homographs, risky TLDs, shortened links, raw IP hosts, and unencrypted HTTP login links without ever visiting or fetching the target URL.
- **Message Checker**: Inspects SMS, WhatsApp, and email text across common Indian scam patterns (KYC urgency, UPI collect fraud, fake job offers, parcel scams, lottery lures) while automatically masking personal details (OTPs, phone numbers, emails, Aadhaar, PAN, and payment card numbers).
- **QR Code Safety**: Decodes uploaded QR images or live camera frames directly in the browser via `jsQR` without opening destinations, inspecting both embedded URLs and fraudulent `upi://pay` refund/collect requests.
- **Full Multilingual Experience**:
  - **57 UI languages across 6 regional groups** (India & South Asia, Europe, Middle East, East Asia, Southeast Asia, Africa) with native-script labels, search & region filtering, automatic browser-language detection, `localStorage` persistence, and RTL (`dir="rtl"`) support for Arabic, Urdu, Hebrew, and Persian.
  - **Instant static catalogs** (`src/data/en.ts`, `src/data/ta.ts`) for English and Tamil that work offline, plus on-demand `/api/translate` (`mode: "ui"`) catalog translation in 60-key batched JSON requests cached by catalog hash.
  - **115 translation languages across 7 world regions** in **Language Translate** for suspicious messages, full threat reports (`mode: "report"`), dynamic Community Watch advisories (`mode: "advisories"`), and interactive guide walkthroughs (`mode: "guide"`), preserving `[REDACTED_*]` tokens, `{placeholders}`, `OTP`, `PIN`, `UPI`, `KYC`, `QR`, `URL`, `1930`, and `cybercrime.gov.in`.
- **Awareness & Recent Reports (`Community Watch`)**: Interactive *"Spot the Scam"* examples and searchable regional scam advisories where verified users can report new scam indicators (PII-masked before saving) and confirm sightings backed by Firebase Authentication and Cloud Firestore.
- **Accessibility & Offline Protection**:
  - Light & Dark themes, Larger Text (`Text+`) toggle, High-Contrast mode, keyboard navigation, text-to-speech report playback, and screen-reader announcements.
  - **Local-Only Mode** for 100% on-device heuristic scanning with localized verdicts, red flags, and next steps when offline or unauthenticated.
  - **How to Use** interactive architecture diagram, FAQ, and **Portable Offline Demo (`.html`)** downloadable for offline workshops and demos.

---

## Architecture Overview

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons | Multi-module workbench, client-side QR decoding (`jsQR`), optimistic 0 ms heuristic previews, multilingual UI (`57` UI languages / `115` translator targets) |
| **Privacy & Heuristics** | Shared TypeScript engine (`src/utils/threatEngine.ts`, `src/utils/privacy.ts`) | Deterministic risk scoring (`0–100`) and automatic PII redaction across both browser and server |
| **Localization** | `src/data/en.ts`, `src/data/ta.ts`, `src/data/uiBundle.ts`, `src/data/guideBundle.ts` | Static English/Tamil catalogs, hash-versioned UI caching, localized offline verdicts, error notices, and RTL direction handling |
| **Backend API** | Express (`server.ts`, port `3000`) + `@google/genai` Interactions API | Server-side Gemini proxy (`gemini-3.5-flash-lite` primary with secondary failover) for `/api/analyze`, `/api/translate`, `/api/offline-demo`, and `/api/health` |
| **Auth & Database** | Firebase Authentication & Cloud Firestore (`firestore.rules`) | Google, Email/Password, and Anonymous Guest sessions; redacted personal scan/translation history & Community Watch advisories |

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
| `npm run build:pages` | Builds the static GitHub Pages bundle (defaults to Local-Only scanning mode) |
| `npm start` | Serves the production build via `node server.ts` |
| `npm run lint` | Runs strict TypeScript type checking (`tsc --noEmit`) |
| `npm run test` | Runs the 61-test unit suite (`tsx --test src/utils/*.test.ts`) |
| `npx eslint firestore.rules` | Lints Cloud Firestore security rules |

---

## API Endpoints (`server.ts`)

- `GET /api/health` — Returns `{ "status": "ok", "service": "CyberKavach" }` for liveness checks.
- `GET /api/offline-demo` — Serves a self-contained downloadable HTML demo (`CYBERKAVACH_Offline_Demo.html`).
- `POST /api/analyze` — Redacts PII, runs deterministic heuristics, and requests structured multilingual AI explanations in the selected UI language. Frontend falls back smoothly to localized heuristic verdicts if offline or `GEMINI_API_KEY` is unconfigured.
- `POST /api/translate` — Translates suspicious messages (`mode: "text"`), threat reports (`mode: "report"`), dynamic Community Watch advisories (`mode: "advisories"`), How to Use walkthroughs (`mode: "guide"`), or the full UI catalog (`mode: "ui"`, chunked into 60-key batches and cached by catalog hash) while preserving `[REDACTED_*]` tokens, protected security acronyms, and `{placeholders}`.

---

## Project Structure

```text
.
├── server.ts                  # Express server, Vite middleware, and Gemini API proxy routes
├── firestore.rules            # Hardened Cloud Firestore security rules
├── firebase-blueprint.json    # Firestore collection schema blueprint
├── firebase-applet-config.json
├── public/                    # App SVG icon and prebuilt static assets
├── src/
│   ├── App.tsx                # Main workspace shell, navigation, preferences, and module routing
│   ├── components/            # Scanner views, RiskReportPanel, LanguagePicker, Community Watch, Translator, How to Use, Auth UI
│   ├── context/               # Firebase Auth state, validation, & sign-in modal lifecycle
│   ├── data/                  # Static en/ta catalogs, uiBundle/guideBundle mergers, language metadata, & demo samples
│   ├── lib/                   # Firebase client SDK initialization
│   ├── services/              # API, localStorage cache, & Firestore service wrappers
│   ├── types/                 # Shared TypeScript interfaces
│   └── utils/                 # Threat engine, PII masking, offline demo builder, i18n/auth helpers & unit tests
├── DEPLOYMENT.md              # Static deployment & Firebase authorized-domain checklist
└── package.json
```

---

## Deployment Notes

- **Full-Stack Hosting**: Build the client (`npm run build`) and run `npm start` (`node server.ts`) with `NODE_ENV=production` and `GEMINI_API_KEY` configured in the server environment.
- **Static Hosting (GitHub Pages)**: See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for instructions on building with `npm run build:pages` and configuring Firebase authorized domains.

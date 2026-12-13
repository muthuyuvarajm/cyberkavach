diff --git a/root/cyberkavach/README.md b/root/cyberkavach/README.md
create file mode 100644
index 0000000..0000000
--- a/dev/null
+++ b/root/cyberkavach/README.md
copilot:whole-file-v1
@@ -1,0 +1,131 @@
+# CYBERKAVACH
+
+CYBERKAVACH is a multilingual digital fraud detection and prevention platform for identifying suspicious scam messages, phishing URLs, fraudulent QR codes and UPI payment scams.
+
+The application combines local rule-based checks with optional Gemini-powered AI analysis, and includes community reporting, scan history, account preferences, accessibility controls and an offline demo.
+
+## Features
+
+- **Message scanner** for detecting urgency, refund scams, OTP requests and other suspicious language.
+- **URL scanner** for spotting deceptive domains, shortened links and phishing indicators.
+- **QR scanner** for inspecting QR payloads and UPI payment requests.
+- **Multilingual interface** and translated risk reports.
+- **Community Watch** for viewing and submitting scam reports.
+- **Local analysis mode** that keeps scans on the device.
+- **Scan history** with portable text-report export.
+- **Standalone offline demo** downloadable from the app.
+- **Firebase authentication and cloud history**, with local fallback support.
+- **Dark mode, high contrast and large text** accessibility options.
+
+## Tech stack
+
+- React 19 and TypeScript
+- Vite 8
+- Tailwind CSS 4
+- Express
+- Firebase Authentication and Firestore
+- Google Gemini API
+- Bun
+
+## Requirements
+
+- Node.js 20 or newer
+- Bun 1.2 or newer
+- A Gemini API key for server-side AI analysis
+- A Firebase project for authentication and community/cloud features
+
+## Local development
+
+1. Install dependencies:
+
+   ```bash
+   bun install
+   ```
+
+2. Create a local environment file:
+
+   ```bash
+   cp .env.example .env
+   ```
+
+3. Set `GEMINI_API_KEY` in `.env`. Do not expose this key with a `VITE_` prefix.
+
+4. Start the development server:
+
+   ```bash
+   bun run dev
+   ```
+
+   The app and API are available at `http://localhost:3000`.
+
+5. Check the server health endpoint:
+
+   ```bash
+   curl http://localhost:3000/api/health
+   ```
+
+## Firebase setup
+
+Firebase configuration is stored in `firebase-applet-config.json` and initialized in `src/lib/firebase.ts`.
+
+Before using authentication or community features:
+
+1. Create or select a Firebase project.
+2. Replace `firebase-applet-config.json` with your project's web configuration.
+3. Enable the Authentication providers used by the app.
+4. Add the local host and deployed host to Authentication authorized domains.
+5. Deploy the included Firestore rules and review them for your deployment.
+6. Use your own moderation and administration process before enabling public report submission.
+
+The included Firebase API key is public client configuration, not a server secret. Restrict the key and secure Firestore rules rather than relying on the key alone.
+
+## Available scripts
+
+| Command | Purpose |
+| --- | --- |
+| `bun run dev` | Run the Express/Vite development server |
+| `bun run build` | Create a production build in `dist` |
+| `bun run preview` | Preview the Vite production build |
+| `bun run lint` | Run TypeScript checking |
+| `bun run test` | Run utility tests |
+| `bun run build:pages` | Build for GitHub Pages |
+
+## GitHub Pages
+
+Pages builds run in static/local-only mode. AI translation and server-side analysis require the Express backend and are not available from the Pages deployment.
+
+For Pages-specific instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).
+
+## API endpoints
+
+The Express server provides these endpoints:
+
+- `GET /api/health` - service health check
+- `GET /api/offline-demo` - download metadata for the standalone demo
+- `POST /api/analyze` - analyze message, URL or QR content
+- `POST /api/translate` - translate text or translated analysis fields
+
+## Security and privacy
+
+- Keep `GEMINI_API_KEY` only in server-side environment variables.
+- Local-only mode performs deterministic rule-based analysis without sending scan content to the AI API.
+- Sensitive text can be redacted before analysis.
+- Add authentication, authorization and rate limiting before publicly exposing the Express API.
+- Review Firestore rules, report retention, moderation and abuse prevention before public launch.
+- Replace any project-specific Firebase configuration and administrator identifiers before deploying to another organization.
+
+This project provides fraud-risk indicators and safety guidance. It does not guarantee that content is safe or fraudulent, and it is not a substitute for verification through an official bank, government or platform channel.
+
+## Repository structure
+
+```text
+src/components/   React interface views and panels
+src/context/      Authentication and app context
+src/data/         Translations and seeded community data
+src/lib/          Firebase initialization
+src/services/     Browser, cloud and AI service functions
+src/utils/        Heuristics, privacy, reporting and test utilities
+server.ts         Express API and development server
+firestore.rules   Firestore security rules
+public/           Static public assets
+```

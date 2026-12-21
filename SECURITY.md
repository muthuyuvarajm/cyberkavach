# CyberKavach Security Policy

## Architecture & Trust Boundaries

CyberKavach follows a privacy-first defense-in-depth design:

1. **Server-only Gemini credentials**: `GEMINI_API_KEY` stays strictly server-side inside `server.ts`. No secrets or `VITE_*` API keys are bundled into the static frontend.
2. **Client + Server PII Masking**: Before sending user input to `/api/analyze` or `/api/translate` — and again server-side across all nested fields in `src/serverApp.ts` — OTPs, PINs, Aadhaar numbers, PAN cards, payment cards, emails, phone numbers, UPI IDs (`[REDACTED_UPI]`), and regional-language numerals (11 Unicode scripts) are masked.
3. **Genuine Local-Only Mode**: When Local-Only Mode is active (or in `vite build --mode pages`), scan content is not sent for AI inspection or history synchronization; deterministic rules run synchronously in-browser.
4. **No Active Scanning / No Payment Initiation**: CyberKavach never visits submitted URLs, never downloads remote files, and never triggers UPI payments.
5. **Firebase Authentication & RBAC**:
   - Cloud Sync, private history deletion, and Community Watch submission require a signed-in, `email_verified` Firebase user.
   - Admin moderation privileges are controlled strictly by Firestore `/admins/{uid}` documents combined with `email_verified` non-guest sessions (matching `firestore.rules`) — never hardcoded emails.
   - Public users only read `status == 'verified_threat'` reports (`visibility == 'public'`); `pending_review` reports are readable only by their reporter and verified admins, while `dismissed` reports are hidden from non-admins.
6. **Express API Hardening**:
   - Strict CORS allowlist (no wildcard `*`), Helmet security headers & CSP, `Permissions-Policy`, `100 KB` JSON size limit, pre-auth per-IP and post-auth tiered `express-rate-limit` quotas (IPv6-safe `ipKeyGenerator`), prompt-injection `<untrusted_input>` delimiting, fabricated threat-intelligence scrubbing, and Bearer Firebase ID token verification via `firebase-admin/auth`.

## Admin Provisioning (Out of Band)

To grant moderation access cleanly:

1. Sign in to CyberKavach with a verified Google or Email account and copy your Firebase **User UID**.
2. In Firebase Console → **Firestore Database** (database ID from `firebase-applet-config.json`), create document:
   - Collection: `admins`
   - Document ID: `<YOUR_FIREBASE_UID>`
   - Fields: `{ "role": "admin" }`

## Reporting a Vulnerability

Do not open public issues with exploit payloads or live credentials. Report vulnerabilities privately to the repository maintainers via GitHub Security Advisories with reproduction steps and impact notes.

## Limitations and operational controls

Redaction is heuristic and cannot identify every secret or private identifier. Local history is scoped to the active account and never implicitly migrated; browser-profile access can still reveal stored records. Shared legacy browser history is not imported. Public community reports must be moderated for accidental private details and malicious submissions. The per-process quotas/concurrency controls are not a distributed abuse-prevention guarantee. Local and AI verdicts are advisory only; never infer live reputation or payment safety from a low score. See SECURITY_AUDIT.md and DEPLOYMENT.md.

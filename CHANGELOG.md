# Security Changelog

## 2026-12-18 — HackSprint 3.0 Security, Privacy, AI & Firebase Hardening

### Security & API Hardening (`server.ts`, `src/utils/serverSecurity.ts`)
- Replaced open cross-origin access with strict origin allowlist (`isOriginAllowed`) backed by `APP_URL`, `CORS_ALLOWED_ORIGINS`, and exact `Host` matching (`403` on disallowed origins).
- Added Helmet security headers (CSP with AI Studio preview iframe compatibility, `X-Content-Type-Options: nosniff`, `Referrer-Policy`) and `Permissions-Policy: camera=(self), microphone=(), geolocation=()`.
- Enforced `100 KB` JSON body size limit (`413` / `400` clean JSON error handlers) and disabled `x-powered-by`.
- Added tiered rate limiting via `express-rate-limit`: `120 / 15 min` general API, `40 / 5 min` AI endpoints (`/api/analyze`, `/api/translate*`), and `30 / 5 min` admin moderation (`/api/admin/moderate`).
- Added Firebase ID Bearer token verification via `firebase-admin/auth` (`401` on tampered/malformed tokens), protected `GET /api/auth/session` and `POST /api/admin/moderate`, and optional `REQUIRE_AUTH_FOR_AI=true` gating.
- Removed hardcoded personal admin email (`yuvimyuvarajyuva@gmail.com`) across UI, service layer, `firestore.rules`, and documentation in favor of `/admins/{uid}` RBAC and verified token claims.

### Privacy & Redaction (`src/utils/privacy.ts`, `src/lib/firebase.ts`)
- Added Unicode regional numeral normalization across 11 scripts (Devanagari, Bengali, Gurmukhi, Gujarati, Odia, Tamil, Telugu, Kannada, Malayalam, Arabic-Indic, Extended Arabic-Indic) using exact 1:1 character offset mapping so regional-language OTPs, phone numbers, and Aadhaar numbers are masked cleanly.
- Added UPI ID (`pa=` + VPA handle) masking with `[REDACTED_UPI]` while preserving email `[REDACTED_EMAIL]` priority.
- Removed account email fields from browser Firestore error logs (`handleFirestoreError`) and anonymized public Community Watch `reporterAlias` fields (`Verified Member` / `Community Member`).

### Threat Engine & Gemini Guardrails (`src/utils/threatEngine.ts`, `src/utils/geminiHelpers.ts`)
- Blocked dangerous URL schemes (`javascript:`, `data:`, `vbscript:`, `file:`, `intent:`, `blob:`, `ftp:`, `about:`) with score `92` (`Critical`).
- Added raw Unicode homograph detection (`unicode-homograph`), zero-width character detection (`zero-width-obfuscation`), and open-redirect query parameter checks (`open-redirect-param`).
- Removed broad `gov.in`/`nic.in` allowlist wildcarding in favor of explicit domain suffix matching and HTTPS enforcement.
- Removed the `&mc=` merchant category score suppression bypass on UPI QR payloads, removed `!merchantCode` exemption on impersonation VPAs, and added UPI VPA/amount/currency validation.
- Strengthened AI score safety floors (`>= 65` -> `>= 85%` floor, `>= 40` -> `>= 80%` floor) and shifted clean three-tier wording to `Low Observed Risk` / `No Threat Detected`.
- Hardened Gemini prompts with `<untrusted_input>` escaping, stripped `payeeAddress` PII from QR context sent to Gemini, and sanitized AI JSON responses to scrub HTML tags and fabricated external threat intelligence (WHOIS/DNS/VirusTotal/CVE).

### Firebase & History Controls (`firestore.rules`, `src/services/cyberkavachService.ts`)
- Restricted `scamReports` public reads to `status == 'verified_threat'` (`pending_review` isolated to owner + verified admin; `dismissed` isolated to admins).
- Restricted sighting confirmation updates to `verified_threat` reports with atomic `confirmations/{uid}` creation.
- Added canonical `computeIndicatorHash` deduplication when submitting Community Watch reports (`indicatorHash`).
- Added batch deletion (`deleteAllCloudScanRecords`, `deleteAllCloudTranslationRecords`) supporting Clear All history across both local storage and Firestore.

# CyberKavach 1.1.0 - 2026-12-21

- Hardened API proxy, CORS, token verification, throttling, no-cache and AI risk fusion.
- Isolated browser histories by account and removed implicit uploads. Hardened static Pages mode.
- Added credential/metadata redaction, ambiguous QR checks, responsive wrapping and reduced-motion/touch support.
- Replaced conflicting Bun resolution with npm lockfile and repeatable CI; added desktop/mobile browser tests.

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
- Added paginated batch deletion (`deleteAllCloudScanRecords`, `deleteAllCloudTranslationRecords`) across both local storage and Firestore.

### Final Submission Verification & Reliability Repairs (`2026-12-18`)
- Unified Smart Check, Link Checker, Community Watch indicator inspection, and Portable Offline Demo routing via `classifyThreatInput` and `validateUrlScannerInput` so non-HTTP schemes (`file:///demo.txt`, `javascript:`, `data:`, `intent:`) classify and score identically (`92/100`, `Critical` / `Dangerous`).
- Added recursive `sanitizeOutgoingAiValue`, `buildPrivacySafeAnalyzePayload`, `buildPrivacySafeTranslateTextPayload`, and `buildPrivacySafeTranslateReportPayload` client + server scrubbers so zero PII leaks into outgoing requests, Gemini prompts, or QR signal details (`[REDACTED_UPI]` never penalizes VPA validation).
- Enforced strict Local-Only Mode isolation across cloud hydration, preference writes, translation history, Community Watch submissions, and full cloud history clearing.
- Fixed Community Watch sighting confirmation rollback on cloud failures and prevented distinct `[REDACTED_*]` reports from colliding during deduplication.
- Aligned client/server admin checks strictly on `emailVerified && !isAnonymous && /admins/{uid}`.
- Split routes cleanly (`React.lazy` + on-demand `jsqr`/`qrcode` dynamic imports + Rolldown manual chunks), deleted 8 orphaned hero/guide images and 5 unused font/animation dependencies so every JS chunk builds under `500 kB`.
- Extracted testable `src/serverApp.ts`, fixed `firestore.rules.test.ts` (`demo-cyberkavach-rules-test` + `visibility == 'public'`), added `firebase.json` and `firestore.indexes.json`, and expanded automated regression tests to 87 passing tests.

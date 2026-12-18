# Security Summary

Following the audit and hardening of **CYBERKAVACH** for HackSprint 3.0, findings are summarized below by severity and remediation status:

### Critical
1. **Hardcoded Personal Admin Email (`yuvimyuvarajyuva@gmail.com`) in `firestore.rules` & Client Code** — **Remediated**: Removed personal email checks from `firestore.rules`, `src/utils/authHelpers.ts`, `src/services/cyberkavachService.ts`, and `security_spec.md`; migrated to Firebase role-based access control via `/admins/{uid}` documents and verified token claims (`checkAdminRole`, `GET /api/auth/session`, `POST /api/admin/moderate`).
2. **Unrestricted Cross-Origin API Access & Missing Token Verification / Rate Limiting** — **Remediated**: Added strict CORS origin allowlisting (`403` on disallowed origins), `helmet` security headers & CSP, `Permissions-Policy`, `100 KB` JSON limit, `express-rate-limit` quotas, `firebase-admin/auth` ID token verification (`401` on tampered/malformed tokens), and optional `REQUIRE_AUTH_FOR_AI` gating in `server.ts`.
3. **Dangerous Non-HTTP Schemes (`javascript:`, `data:`, `intent:`, `file:`) & UPI `&mc=` Merchant-Code Score Bypass** — **Remediated**: Flagged dangerous URL schemes (`Critical`, score `92`), removed the `&mc=` `score = Math.min(score, 12)` cap and `!merchantCode` impersonation exemption in `src/utils/threatEngine.ts` and `src/utils/offlineDemo.ts`, and tightened `TRUSTED_ROOT_DOMAINS` to prevent subdomain spoofing under `.gov.in`/`.nic.in`.

### High
4. **Public Exposure of Unverified `pending_review` Community Reports & Duplicate Report Creation** — **Remediated**: Restricted `scamReports` reads to `status == 'verified_threat'` publicly (`pending_review` readable only by verified reporter or admin; `dismissed` admin-only), restricted sighting confirmations to verified threats, and added deterministic canonical indicator hash deduplication (`computeIndicatorHash`).
5. **Regional-Language Numeral & UPI VPA PII Bypass in Redaction** — **Remediated**: Added 1:1 offset-mapped Unicode numeral normalization across 11 scripts plus `[REDACTED_UPI]` masking (`pa=` parameters & standalone VPA handles) in `src/utils/privacy.ts`.
6. **Prompt Injection & Fabricated Threat Intelligence Risk in Gemini Prompts** — **Remediated**: Isolated untrusted user inputs inside `<untrusted_input>` wrappers (`wrapUntrustedPromptInput`), stripped `payeeAddress` from UPI metadata sent to AI (`redactUpiStructureForAi`), scrubbed HTML tags and fabricated WHOIS/DNS/VirusTotal/CVE claims (`sanitizeAiAnalysisResponse`), and enforced deterministic AI score safety floors (`mergeAiAndHeuristicScores`).

### Medium
7. **Account Email PII in Error Logs & Public Reporter Aliases** — **Remediated**: Removed `email` and `providerInfo.email` from `handleFirestoreError` (`src/lib/firebase.ts`) and replaced email-derived `reporterAlias` values with anonymized aliases (`Verified Member` / `Community Member`).
8. **Missing Unicode Homograph, Zero-Width & Open-Redirect URL Detection** — **Remediated**: Added `unicode-homograph`, `zero-width-obfuscation`, `open-redirect-param`, and UPI `pa`/`am`/`cu` validation in `src/utils/threatEngine.ts`.
9. **Missing Full Cloud + Local History Deletion** — **Remediated**: Added `deleteAllCloudScanRecords` and `deleteAllCloudTranslationRecords` (`writeBatch`) and wired batch + single-item deletion across Overview and Translator views.

---

## PoC Verification

All implemented fixes are verified via automated unit, security, privacy, and live HTTP server regression tests (`87` passing tests across `src/utils/*.test.ts` recorded in `TEST_RESULTS.txt`), static Firestore rules linting (`npm run lint:rules`), TypeScript type checking (`npm run lint`), dependency audit (`bun audit` — 0 vulnerabilities), production builds (`npm run build` and `npm run build:pages` with all JS chunks `< 500 kB`), production Express server smoke test (`/api/health` and `/api/offline-demo`), and headless Chromium browser inspection (`http://localhost:3000`). Note that `firestore.rules.test.ts` (`demo-cyberkavach-rules-test`) is **NOT VERIFIED LOCALLY** because no Java JRE runtime is installed in this container (`java: not found`); live Firebase Emulator execution is configured with Java 21 in `.github/workflows/ci.yml`.

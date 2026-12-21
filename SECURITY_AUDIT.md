# CyberKavach 1.1.0 — security review & release verification
**Date:** 21 December 2026 | **Scope:** supplied CyberKavach ZIP (source, local builds, Express API, Firebase rules, static browser flows). The original upload was not modified.

## Executive decision
**Release candidate verified locally; stage before public deployment.** The supplied app is a structural phishing/message/QR risk inspector with optional AI, not a live threat-intelligence service. The following findings were remediated in code; no claim is made that all possible vulnerabilities are absent. Severity below is a review priority, not a formal CVSS rating.

| Priority | Observed issue | Remediation / evidence |
|---|---|---|
| High | Shared browser history could be rendered and auto-uploaded after a different person signs in; Local-Only records were implicitly synced | Account-scoped storage keys and workspace state, no implicit upload, stale session callback guards, Pages account persistence disabled; historyScope + regression tests |
| High | Unconditional trust of one reverse-proxy hop allowed directly connected clients to supply forwarded IPs; token verification was performed before general rate limiting | Trust defaults to zero, explicit topology setting; network-address limiter ahead of JSON parsing and token verification; account-scoped quotas, upstream concurrency cap; spoofed IP regression |
| High | Model scores could lower even critical deterministic warnings | Fusion never lowers deterministic score; duplicate/case-ambiguous UPI fields flagged as critical; risk fusion and QR regressions |
| High | Seeded demo advisories were treated as confirmed live reports and could merge into actual pending reports, inheriting fake confirmation counts/status | Separate seed keys, demo label, disabled demo confirmations, excluded seeds from real metrics; regression verifies real status/count unchanged |
| Medium | Production CORS trusted request Host; private API responses lacked consistent cache restrictions; undefined production AI auth setting allowed unauthenticated use | Explicit configured origins; no-store/no-transform; API auth defaults on, production revocation checks, generic errors, JSON 404 and RBAC tests |
| Medium | Short non-cryptographic catalog hash reused for AI response cache; client cached reports despite differing raw inputs/redaction preferences | Server SHA-256 keys over relevant sanitized inputs; client analysis in-flight dedup uses exact account/request inputs and no long-lived analysis cache |
| Medium | Common URL credentials/tokens, payment metadata, unknown VPA aliases could survive redaction; deterministic hash of masked PII and model-generated history fields could expose identifying info | Extended best-effort redaction, mask payee name before AI, scrub stored snippets/notes, do not fingerprint original masked identifier; synthetic privacy tests |
| Medium | Static Pages mode was only forced on initialization; users could enable online controls; third-party preconnects occurred before user opt-in | Permanent Pages Local-Only mode, no account menu/session persistence; removed preconnects; browser tests verify no third-party requests in tested flows |
| Low | QR parsing could consume excessive decoded pixels/frame processing; encoding negotiation ignored q=0; asset caching and copied assets were unnecessarily broad | File types/size and decoded pixel limits; camera frame downsizing; correct encoding quality; cache only hashed assets immutably, remove redundant image copy |
| Build / UX | Conflicting esbuild/Vite dependency ranges prevented normal npm install; earlier CI/Bun lock did not match npm workflow | One npm lockfile, Node 24 scripts, CI for builds, audits, Playwright, emulator; mobile header wrapping, touch targets, reduced-motion behavior, safer copy; preserve existing visual design |

## Verified evidence
- Node 24.24.0; npm 11.21.3; clean `npm ci` succeeded.
- `npm run verify`: TypeScript check, Firestore rule lint, **117/117 unit and HTTP API tests**, full-stack build, Pages build.
- `npm run test:rules`: **2/2 Firestore emulator suites**, covering profile/history isolation and deletion, community report moderation and vote-stuffing prevention. Rules were not deployed to the live database.
- `npm run test:e2e`: **2/2 scenarios**, Chromium 1440px and 390px. Checked local URL/message scans, OTP and URL-secret masking in storage, manual QR + generated QR image decode, theme, Tamil/English switching, all navigation views, offline HTML download, viewport overflow and JavaScript errors; no external HTTP(S) requests recorded in these scenarios.
- Production server smoke: root 200; hashed assets 200 and immutable; health 200; unknown API 404; unauthenticated session 401; API no-store/no-transform.
- `npm audit --json`: **0 reported vulnerabilities** (all severities, including dev dependencies) at review time. This is a registry advisory snapshot, not a security guarantee.
- Supplied ZIP had the Firebase *web client* API key/project identifiers. They are not Admin credentials. Confirm API/domain restrictions separately; no server Gemini key or private service-account key was found in reviewed source.

## Important design decisions & residual risks
- Node/npm replaces Bun (the old lockfile was removed). Static Pages is locked offline, and local records no longer upload automatically. Legacy v1 shared storage is not read or migrated; clear old browser data manually if no longer required.
- Account-scoped storage is not encryption or a defense against someone with browser-profile access. Masking is heuristic, models can hallucinate, risk scoring is advisory, and the offline HTML intentionally uses simpler local rules than the React app.
- Public approved Firestore reports contain a reporter UID and arbitrary user-submitted text; rules enforce schema/authorization, not semantic PII sanitization. Review before publishing; isolating reporter identity into a private collection would require a data migration and staging approval.
- Rate-limit/concurrency counters are per process. Multi-instance deployments need shared limits, ingress quotas and monitoring. CORS is not authentication.
- Production live Gemini access/model availability, Firebase email/Google sign-in, token revocation, real database permissions/indexes, hosting TLS and actual camera hardware were not validated. No live credentials were used; no external services or repositories were modified. AI/API cases were tested with mock dependencies and Firestore emulator.
- Browser tests cover two viewports, not a full accessibility certification, exhaustive language QA or measured Lighthouse performance. No full penetration-test certification is implied.

## Deployment checklist
1. Install Node 22+ and Bun, then run `bun install --frozen-lockfile` from the repository root.
2. Configure `.env` from `.env.example` with exact HTTPS APP_URL, separate server-only GEMINI_API_KEY, Firebase project and database settings as appropriate. Keep REQUIRE_AUTH_FOR_AI=true. Set TRUST_PROXY=0 for direct hosting or 1 only behind a verified reverse proxy.
3. Configure Firebase Admin ADC, restrict the web key, set authorized domains and enable required sign-in methods. Deploy rules/indexes to a staging project and verify user/admin boundaries.
4. Run `npm run verify`, `npm run test:rules`, `bun audit`, and `npm run test:e2e`.
5. Start the full-stack service with NODE_ENV=production. Test real auth/AI on synthetic data and approve remaining controls before public launch. Alternatively, serve dist-pages/ for a backend-free local-only demo; it intentionally has no cloud login/AI translation.
6. Set spending alerts, rate limits, HTTPS, monitoring and periodic dependency updates. Do not treat a local risk verdict as a guarantee.

## References
- Express proxy guidance: https://expressjs.com/en/guide/behind-proxies.html
- Firebase security checklist: https://firebase.google.com/support/guides/security-checklist
- Firebase FAQ (web API keys): https://firebase.google.com/support/faq

# HSJA V15 — Restricted launch and recovery runbook

V15 is a release candidate, not a production deployment or security certification. Keep existing dev credentials private. Use a separate staging Neon database and Neon Auth environment; never copy real personal data into a test environment without authorisation and appropriate safeguards. Existing global Course/News/WebsitePage models are shared; initial deployment is single-organisation only.

## A. Local verification (Git Bash, Node 22)

1. Back up V14, extract V15 separately, copy private .env locally. No V15 migration. Confirm the correct development database and expected 33 migrations before any database operations.
2. `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`.
3. `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`.
4. `node --experimental-strip-types scripts/hsja-v15-regression.mjs` (all 15 offline scripts; no database access).
5. Use real development accounts in separate browser profiles; see section D.

## B. Offline preflight before a hosted staging deployment

In staging secrets, configure DATABASE_URL (pooled), DIRECT_URL (unpooled), both with sslmode=verify-full, NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET, HSJA_PUBLIC_ORGANIZATION_ID (actual organisation UUID in that environment), NEXT_PUBLIC_SITE_URL (canonical HTTPS origin). Use independent generated secrets and restricted database roles. Never put secrets in NEXT_PUBLIC_* values. RESEND_API_KEY, EMAIL_FROM and EMAIL_OTP_SECRET require review for email features. Existing dev variables are not production configuration. Example variable names only, no secrets:

```
HSJA_PUBLIC_INDEXING_ENABLED=false
HSJA_DIRECT_UPI_ENABLED=false
HSJA_ZOHO_SANDBOX_ENABLED=false
HSJA_ZOHO_SANDBOX_WEB_ENABLED=false
HSJA_ZOHO_SANDBOX_REFUNDS_ENABLED=false
HSJA_ZOHO_SANDBOX_WEBHOOK_ENABLED=false
HSJA_AUTOMATION_ENABLED=false
HSJA_AUTOMATION_EMAIL_ENABLED=false
HSJA_SCHEDULER_ENABLED=false
HSJA_ACCOUNT_INVITES_ENABLED=false
HSJA_MANUAL_EMAIL_ENABLED=false
HSJA_ONLINE_APPLICATIONS_ENABLED=false
HSJA_JOB_APPLICATIONS_ENABLED=false
HSJA_RESUME_UPLOADS_ENABLED=false
HSJA_VOLUNTEER_APPLICATIONS_ENABLED=false
HSJA_CERTIFICATES_ENABLED=false
```

Run `node --env-file=.env --experimental-strip-types scripts/hsja-v15-preflight.mjs staging` with the staging configuration in a secure local terminal (or omit --env-file when the environment is injected by the hosting platform). Never share .env. The checker prints only variable names and static findings. A localhost-only development config is expected to fail canonical HTTPS checks; do not change dev URLs merely to pass the hosted preflight. Enabled optional flags warn for staging, and fail the initial restricted public-launch preflight. The recruitment flag is the only exception: it is allowed on the canonical public domain only when `HSJA_RECRUITMENT_PUBLIC_APPROVED=true` and the deduplication secret is configured; the runtime recruitment gate checks the same approval flag. The tool is not a runtime feature gate, does not validate actual credentials, DB identity, domain ownership, secret strength beyond length, provider permissions or hosting. Apply the same environment at build and runtime; re-run after changing it.

## C. Hosting and public indexing

- Use access-controlled staging; robots.txt and X-Robots-Tag are crawler instructions, not security boundaries. Keep indexing OFF until content and deployment are approved. V15 requires `HSJA_PUBLIC_INDEXING_ENABLED=true` AND valid HTTPS origin to generate sitemap / allow indexing. Rebuild with approved configuration. Private routes get noindex/no-store headers regardless of indexing setting; confirm actual delivered responses since Next/CDN can override cache settings. No changes to auth middleware protocol. Do not turn on indexing to bypass staging access controls.
- Choose Node-compatible hosting; verify Next.js build, font downloads, Neon network, auth callback origins, custom domain and TLS. Require HTTP->HTTPS redirect, MFA for platform admins, platform request-size cap (including chunked requests), trusted proxy IP header handling and shared rate limiting. Configure logs to avoid storing credentials or personal data. Existing CSP is report-only; review violations before enforcement, especially payment sandbox. Do not claim CSP enforcement.
- Do not enable live payments, direct UPI, tax receipts, external scheduler, public uploads or mass communications without separate approvals and testing. Public enquiry is not a donation/payment collection. Existing public contact endpoint remains enabled; review abuse controls, privacy notice and retention before public exposure. Public feature flag list is intentionally conservative for initial launch, not a full feature inventory.
- Review published legal details, bank/merchant approval, privacy/terms/refund policy, lawful consent, data retention and CA classification. Confirm approved 12AB/80G orders before making public tax claims. No foreign donation collection unless separately legally authorised.
- Run the same preflight with `public` on intended restricted public config; resolve errors and sign off warnings. Deploy only after explicit operator approval. No automated deployment command is included. If any migration is pending in target, review and back up first; no V15 migration to apply. Enable optional modules individually after acceptance.

## D. Runtime acceptance evidence (record status, date, operator, test account and redacted results)

- Unauthenticated requests and suspended users cannot view private pages or APIs; each of Super Admin, NGO-only Central Admin, other Central Admin, Teacher, Staff, Student, Branch Admin sees only permitted data. Test cross-branch/student/organisation ID manipulation and denied API responses, not only navigation. NGO-only account denied education, finance, CMS and Super Admin mobile reports. Global models preclude multi-tenant isolation claims.
- Sign-up OTP, verified email linking, reset, email change, logout and session behavior; do not send to real recipients during staging without consent. Check rate-limit abuse including spoofed forwarding headers. Review Neon provider restrictions and session revocation before launch.
- Admission, payment and refund flows, separate finance maker/checker, bank reconciliation, CSV formula safety, journal immutability and reversal, accounting totals against known fixtures. Use only isolated synthetic records. No real payments or production accounting until approved.
- CMS draft private, stale edit rejected, publication and restoration, bilingual navigation, private document/resume access, PDF/file safety and upload limits. Malware scanning remains outstanding. Verify mobile and keyboard usability, low bandwidth, responsive views, PWA does not store private records, and no-store headers on private routes/API including auth. Verify robots/sitemap in both indexing states with controlled staging; check HTTP status, canonical URLs and private X-Robots-Tag.
- Test Zoho sandbox refunds and signed webhook on a secure staging URL only; verify duplicates, malformed signatures, unknown provider result and isolation from real ledger. Test automation preview and duplicate prevention with synthetic student and approved test email; external scheduler remains off until end-to-end verified.
- Query plans and representative load tests, PostgreSQL connection usage, error rates, request timeouts and latency. Do not run destructive load tests against production. Review unresolved source risks and perform independent security review.

## E. Backup and recovery

- Record operator, database/branch identity, backup timestamp, target RPO/RTO, retention, and hosting version before release. Confirm provider plan backup/restore capabilities. Take a restore point and, if approved, encrypted off-platform backup using the unpooled endpoint. Keep credentials out of command history/logs; do not put database dumps in the source ZIP. A CSV export is not a backup. Include private attachments, auth configuration and provider settings in the recovery inventory; Neon Auth recovery requires provider-specific verification.
- Restore into a separate isolated database/branch and verify migration history, schema, row counts, authorised logins, documents and financial totals with synthetic/approved data. Record actual measured recovery time and data loss. Do not overwrite production. No restore drill has been executed by the V15 release process.
- If deployment fails, stop new side effects at environment/hosting level and roll back to previous compatible application release; confirm schema compatibility. Never blindly run reset, drop or restore against production. If data corruption is suspected, preserve evidence and obtain explicit restore approval.

### V15.2 brand SEO update
The indexing condition is now the explicit true flag plus normalized `https://hsjahisar.org.in` only; public preflight rejects other HTTPS origins. Staging uses its own origin with indexing disabled. Use the V15.2 release document for Search Console and canonical domain launch instructions.

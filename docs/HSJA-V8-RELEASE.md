# HSJA V8 — Operational consolidation

Baseline: latest user-uploaded V7 archive, including the branch registration TypeScript fix and Neon signup OTP fix. 27 earlier migration SQL files and package manifests remain byte-identical. No live database or provider calls were made. No dependency changes.

## Changes
- Grouped Central Admin page read guards use the existing nine `actionGrants` groups. The sidebar filters links, but access is enforced in page content and protected API handlers. Mixed dashboard requires all nine groups; mixed workspace requires WEBSITE, EDUCATION, STAFF, COMMUNICATION; cash activity requires FINANCE and NGO. Analytics needs FINANCE, EDUCATION, STUDENTS, ORGANISATION; branch budget reads need FINANCE and NGO. Audit, admin email change, account directory, delegation, role editor, credentials and branding remain Super Admin only. Existing null grants retain their original all-grants behavior. Independent branch roles retain their delegated operations. Dashboard's five server query components now filter by organization. Grouped workflows may need reference data (e.g. student names in admission or finance pages); this is not field-level isolation. Legacy global course/news/page models still assume one organization. Test direct URLs and API requests as well as sidebar.
- Timetable: dated IST sessions for upcoming/running batches and active assigned teachers. Server checks batch date bounds, active branch membership, time validity, overlapping batch or teacher sessions, and scope; serializable transaction. Cancellation retains history. No recurrence, room conflict detection, or automatic reschedule after teacher/batch changes. Cancel outdated sessions when changing assignments. Teachers see their assigned sessions; students see confirmed enrolments, active branches and matching batch; branch admin sees own active branch schedules. Up to 200 upcoming rows.
- Super Admin account directory: search, pagination, active/status, branch and organization roles, local Neon identity link status. Existing signup/verification page and registration/role pages remain the way to create users. Linked is NOT live email verification. No passwords or OTPs exposed, no auth identity editing or privileged provider account creation.
- Account invitation template and delivery attempts: explicit confirmation, active unlinked registered accounts only, organization scope, rate limits (20/hour per organization, one attempt per recipient per 24h), durable pending row before external send, no automatic retry of ambiguous outcomes. ACCEPTED is provider acceptance, not delivery. PENDING/UNKNOWN require manual reconciliation in Resend. Templates are plain text; no OTP or credential in invitation. A public HTTPS application URL and existing verified Resend sending credentials required. Public signup must be enabled intentionally if using this workflow; retain existing verified email and role checks. No email sent in this build.
- Recorded cash activity: exact integer paise calculations from Decimal totals; completed fees/refunds, posted NGO donations/expenses; calendar month in IST; CSV export. Missing transaction dates counted separately (all time). No grant double-counting. Not double-entry accounting, bank reconciliation, statutory financial statement or proof of payment.

## Migration
`20261225100000_timetable_account_invites`: two new tables `ClassSession`, `AccountInviteDelivery`, one nullable `Organization.accountInviteTemplate` JSON column. All 27 earlier migration SQL files unchanged. Additive transaction; no record deletion. Review and use only an approved development database with backup.

## Configuration
Keep the existing private `.env`, Neon auth settings, SSL, verified Resend sender and API key. Never include credentials in ZIP. The new optional invitation feature defaults OFF:
```
HSJA_ACCOUNT_INVITES_ENABLED=false
HSJA_ACCOUNT_INVITE_SITE_URL=
```
After the actual website is deployed and tested at its HTTPS URL, set that trusted origin (no path/query) and enable if desired. `EMAIL_FROM` and `RESEND_API_KEY` are existing settings; do not change functioning OTP settings. Existing admin email-change API remains development-only by design. Do not relax this in production without separate review.

## Local validation
1. Backup source and approved development database, extract separately, copy private `.env`.
2. `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`.
3. Review migration; `npx prisma migrate deploy`, `npx prisma generate`, `npx prisma migrate status` (28 migrations).
4. `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`.
5. `node --experimental-strip-types scripts/hsja-v8-smoke.mjs`, `npm run dev`.
6. Verify all existing role login/OTP flows; register a test user, inspect directory, search, verify linked status, check no secrets. Leave invitations disabled until website is deployed; then send one approved test invite to an intended test recipient and check Resend delivery status. Verify recent-attempt limit and Super Admin restriction.
7. Create a class using assigned teacher; test overlap, invalid times, wrong teacher/branch, cancellation, same-date adjacent times, student/teacher/branch scope. Test direct route access as restricted Central Admin; verify dashboard, API 403, permissions restored after granting. Use a separate browser profile, test role data only. Test finance month totals and CSV against source records; no real payment needed.
8. Verify responsiveness at 320,375,430,768,1024,1366,1440,1920 px. All new views need actual browser tests.

## Verification performed in development container
368 application TS/TSX files parsed without syntax errors; 119 prior helper assertions and 116 new helper assertions passed. Package manifests and three previously fixed source files byte-identical. Offline `npm ci` failed with ENOTCACHED for eslint, so full Prisma validation, migration execution, generated-client semantic type checking, lint, Next build, runtime database/provider/browser/authorization tests not performed here.

## Remaining / limitations
Payment gateway not chosen; no payment orders or webhook integration added. SMS/WhatsApp not configured. No automatic sending beyond existing scheduler endpoint, and external scheduler not provisioned. Dedicated native app, complete Hindi portal/form translation, remaining fixed CMS copy and layout, advanced examination formats, bank reconciliation/double-entry accounting, complete account provisioning/suspension/password-reset admin workflows, per-field data isolation, full security/performance testing and deployment remain. Existing PWA, all current modules, provider setup and migration history preserved. No production deployment performed.

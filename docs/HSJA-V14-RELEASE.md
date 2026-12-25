# HSJA V14 — Mobile workspaces and aggregate reporting

Baseline: user-uploaded HSJA V13 ZIP. No new dependencies, database models, migrations, environment variables, live provider requests, or automatic messages. All 33 prior migrations and Prisma schema remain unchanged.

## Features

- `/admin/mobile`: Super Admin only. Aggregate current education/NGO records, period admissions, attendance, LMS assessment, recorded fee payments/refunds and NGO ledger metrics.
- `/admin/ngo-mobile`: Super Admin or Central Admin with NGO grant. Only NGO current records, programme delivery, consented participation and posted NGO ledger totals. The branch budget shortcut is shown only if the existing permission policy permits it. Management links still use existing page/API authorization and are not read-only.
- `/api/admin/mobile/v1/summary?view=admin|ngo&from=YYYY-MM-DD&to=YYYY-MM-DD&format=json|csv`: authenticated read-only versioned report, organization derived from session, no arbitrary organization/participant/student IDs. Default is current IST month-to-date; both dates are required if supplied; max 366 inclusive days; no future dates. Unknown and duplicate API query parameters rejected. JSON uses a versioned metric shape; CSV fixed metric codes with no individual IDs, answer text, contact details or user input. Decimal money amounts are strings. All report queries are scoped and use a RepeatableRead transaction. API responses are private/no-store. Missing denominator yields null, not zero. No sandbox payment models queried.
- `/admin/roles`: explicit NGO-only provisioning option; creates Central Admin with `["NGO"]` atomically and audits the grant. Existing Central Admin grants are not automatically altered. Existing super administrators are not eligible for the NGO-only creation. Full central grant remains explicit. Other branch roles remain independent. The pre-existing null central grant convention still means broad access; use action delegation for existing accounts. NGO-only grant permits authorized NGO operations, not merely viewing reports.
- Existing public HSJA PWA manifest has Admin and NGO workspace shortcuts, where browser-supported. Service worker unchanged: generic offline page only, no private records stored by it. The existing public PWA is not two separate native apps. Sign in online using existing role accounts. Browser behavior and mobile device session security need testing.

## Report definitions and limits

Current records are snapshots, not historical as-of balances. Period results use activity day (SQL DATE) or IST timestamp boundaries for admission, submission, payment/refund date. Current statuses can change after the period. Attendance rate is PRESENT / (PRESENT + ABSENT), excludes LEAVE; quiz score is total correct / total questions in submitted attempts. Written graded/pending counts are for submissions in period. NGO counts are distinct consented participant **records**, not unique people or measured outcomes; only PRESENT participation in COMPLETED activities is included. NGO ledger totals use POSTED donation/expense records; fee and refund totals use completed records, not actual bank balances, audited accounts or statutory statements. Reports are live aggregates; CSV reruns the query and can differ from a previous screen after data changes. A 20-second transaction timeout and bounded periods limit requests; no performance benchmark or independent penetration test has been conducted.

## Install and test

1. Back up V13 source and securely retain private .env outside the release; verify development DB target. Extract V14 to a clean folder and copy your private .env locally.
2. `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`. Expected 33 migrations, no V14 migration. Do not apply to production without explicit review.
3. `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`.
4. `node scripts/hsja-v14-smoke.mjs` (133 helper assertions); `node scripts/hsja-v14-route-smoke.mjs` (34 mocked contract assertions). Mock test uses fake authorization and a fake Prisma transaction, not real auth or DB.
5. `npm run dev`; sign in as Super Admin and open /admin/mobile and /admin/ngo-mobile. Check ranges, report totals vs existing source screens, blank denominator display and CSV. Use a development-only eligible staff account: grant NGO-only under /admin/roles; log in in a separate browser profile; confirm NGO workspace and scoped report work and super-admin report, finance, student, and website routes are denied without relevant grants. Test suspended and unauthenticated accounts; revoke test grant if no longer required. Do not assign unrelated branch access for an isolated NGO account.
6. Test mobile layout in real devices; install PWA only in supported browser/secure context; confirm logout and generic offline notice. Test existing logins, automation preview (keep execution disabled), finance and editorial functions.

## Backup and recovery checklist

- Source backup: versioned ZIP without private .env, .neon, .git, node_modules, .next, tsbuildinfo, private keys or deployment credentials. Keep .env encrypted separately, never share via chat or include in ZIP.
- Database backup: use approved Neon backup/restore or branch capability for your plan, or an authorized PostgreSQL backup procedure using the proper direct database endpoint. Confirm scope includes app schema, required auth data/roles and any external provider state separately. Store encrypted with limited access and verify retention. A source ZIP or aggregate CSV is not a database backup.
- Restore test into an isolated development database; validate migration history, account logins, records, attachments and accounting totals before considering production restore. Do not restore over production or run destructive commands without explicit approval.

## Verification and remaining work

Syntax parsing: 636 non-generated TS/TSX/MTS/CTS files, zero syntax diagnostics (before documentation). Previous V3–V13 helper scripts ran successfully (747 assertions reported by scripts). V14 133 helper + 34 mocked route/report assertions. Schema and all 33 migrations byte-identical to input. npm ci --offline --ignore-scripts failed ENOTCACHED (ESLint); full dependency-backed TypeScript, Prisma validation, lint, build, DB integration and browser tests must be run locally. No production changes performed. Native Android/iOS APKs, mobile token/auth protocol, push, biometrics, GPS/offline field entry, actual bank/payment activation, SMS/WhatsApp, production scheduler, full backup automation, performance/load/security and deployment testing remain separate work.

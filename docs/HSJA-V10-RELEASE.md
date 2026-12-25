# HSJA V10 — Sandbox, Hindi content, written assessment and communication

Baseline: user-uploaded working V9 with both tested Zoho scripts, 29 migrations. New additive migration creates five models and two optional organisation JSON settings. Existing package manifests, existing migrations and both Zoho scripts unchanged. No live database, payment, email, DNS or deployment action was performed during this release.

## New pages
- `/admin/zoho-sandbox`: Super Admin-only INR 100 fee/donation simulation laboratory. Automatic refresh token exchange, isolated test session/verification history, signed webhook metadata. See HSJA-V10-ZOHO.md.
- `/admin/translations`: Website grant for Central Admin (or Super Admin). Publish/reset plain-text headings and introductions of Hindi homepage and nine informational pages. Publication is immediate after explicit confirmation, no draft workflow. Static Hindi cards, English pages, nav labels and metadata are unchanged; this is not complete multilingual coverage.
- `/teacher/written-exams`: Assigned batch written assessments with prompt, max marks (1–100), IST deadline, one response per confirmed admission, archive, manual grading and feedback. List limited to recent 50 assessments / 100 attempts each; no grade edits or pagination yet.
- `/student/written-exams`: Own admission assessments and results, single final response, no edit after submission. MCQ quiz workflows unchanged.
- `/admin/communications`: Super Admin-only editable compliance email template, manual self-test and legal expiry summary, provider acceptance history. No arbitrary recipient or bulk sending. Set `HSJA_MANUAL_EMAIL_ENABLED=true` only if ready to send an actual email to own account. Uses existing RESEND_API_KEY and EMAIL_FROM. ACCEPTED is not proof of inbox delivery. No automated mailing, SMS or WhatsApp in this release.

## Installation / test

Back up old project and dev DB. Extract into clean folder; copy private .env separately. Generated Prisma code is deliberately omitted as it would be stale after schema changes; `npm ci` runs `prisma generate`, also run explicitly. `.neon` and build metadata excluded.

```
npm ci
npx prisma generate
npx prisma validate
npx prisma migrate status
# after confirming dev DB and reviewing SQL, apply:
npx prisma migrate deploy
npx prisma generate
npx prisma migrate status
npm run lint
npm run build
npm audit
npm audit --omit=dev
node --experimental-strip-types scripts/hsja-v10-smoke.mjs
npm run dev
```

Expected: 30 migrations and 108 V10 helper assertions. 320 prior helper assertions and 108 new assertions passed in the authoring environment. TypeScript parsing checked all app source; standalone helper type checks passed. npm ci offline failed ENOTCACHED; full Prisma schema validation, migration execution, generated types, ESLint, production build, browser and provider integration checks are pending local execution. The provider sandbox API success from V9 was reported by the user, not repeated by this release.

## Functional tests
- Sign in each role; verify OTP/login, navigation and existing V9 modules.
- Sandbox disabled with incomplete configuration; wrong role rejected; simulate checkout success/failure, server recheck, check no real ledger movement.
- Hindi editor publish and reset; check /hi and /hi/about; reject unrelated roles and invalid HTML.
- Create written assessment as Teacher for assigned batch, Student submits once before deadline, Teacher grade within maximum, student sees marks; deny unassigned teacher, wrong student, expired and duplicate attempts; check archive.
- Communication centre remains disabled by default; template save; with explicit enable and consent self-test sends to registered Super Admin email only, check delivery dashboard. No credentials printed.
- Check mobile navigation and all new pages in small screen widths.

## Remaining
Live gateway and real student/donation checkout, provider refund/settlement integration, full double-entry accounting and bank statement matching, tax receipt verification, complete CMS and multilingual forms, scheduled email/SMS/WhatsApp, native app, full browser/security/performance testing and production deployment remain unfinished. Do not treat code existence, helper tests or an npm audit as proof of production security. Form 106 order review and official bank account/commencement compliance remain prerequisites for live collection. Existing direct bank UPI configuration stays unchanged/disabled unless explicitly configured by the owner.

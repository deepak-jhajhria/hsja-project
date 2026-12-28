# HSJA V15.5 — Recruitment schedule, eligibility and no-cost notifications

## Implemented in this update

1. Added organisation-scoped `RecruitmentSettings` with a new additive Prisma migration: `20261228193000_recruitment_settings_and_free_email_queue`.
2. Added Admin → Communication → Recruitment settings (`/admin/recruitment/settings`). Super Admin and Central Admin with the APPLICATIONS grant can edit application dates, tentative interview dates, the salary/remuneration note and the enabled switch. Every save is audited.
3. Defaults are application start 30 December 2026, application close 7 January 2027, tentative interview window 8–14 January 2027, and age 18–50 inclusive. Age is calculated on the application closing date; changing the closing date automatically changes the age cutoff date.
4. The public form and server API both enforce the application window and age eligibility. The application page displays the schedule, age rule and salary note. Admin interview scheduling (bulk and individual) enforces the current interview window.
5. The salary note deliberately contains no invented amount. Admin must enter only the approved post-wise remuneration information from the signed vacancy notice.
6. The existing single form, five distinct preferences, one-application Aadhaar HMAC duplicate check, masked Aadhaar upload (mandatory, max 100 KB), optional photo/education scans, original certificate metadata, downloadable PDF and private tracking flow remain in place.
7. Interview scheduling now creates an immediate candidate-portal update and an Email queue. The free Resend dispatcher is capped in application code at no more than 100 sends per 24 hours and 3,000 sends per India calendar month. Pending messages remain queued and can be dispatched by an authorised Admin later.
8. Automated SMS and WhatsApp sends have been removed from the no-cost setup. The existing manual call and WhatsApp contact links in the application inbox remain. No fake “sent” status is shown for channels that were not sent.
9. Updated `env.recruitment.example`, test scripts, admin navigation, and release/setup notes.

## No-cost provider boundaries

- Email uses the existing Resend SDK and existing `RESEND_API_KEY` / `EMAIL_FROM` variables. The free plan currently advertises 3,000 emails per month and 100 per day. The application clamps the recruitment dispatcher to these limits or a lower configured value. This is an application-side guard for recruitment mail, not a live reading of the provider account's total usage; other HSJA email features using the same API key also consume provider quota.
- Resend must have a verified sender domain and a valid sender address. Provider `ACCEPTED` means the provider accepted the request, not that the recipient opened or received it.
- The application portal is updated without an external provider: the candidate sees the interview date and venue after authenticating with their registration reference and private tracking code. Browser Push/Web Push was considered but is not included in this update; the implemented no-cost portal channel does not require browser notification permission.
- Automated WhatsApp Business and SMS are intentionally disabled. Business-initiated WhatsApp interview templates and SMS normally have message/provider charges and approval requirements. Do not add paid credentials unless HSJA separately approves costs, templates, DLT/sender requirements and consent.

## Environment file handling

The uploaded source archive did not contain the private `.env` file. This update therefore does not overwrite or fabricate the user's existing secrets. Merge the following new/updated variables from `env.recruitment.example` into the existing local `.env` and the hosting provider's encrypted environment settings:

```dotenv
HSJA_JOB_APPLICATIONS_ENABLED=false
HSJA_PUBLIC_INDEXING_ENABLED=false
HSJA_RECRUITMENT_PUBLIC_APPROVED=false
HSJA_PUBLIC_ORGANIZATION_ID=
NEXT_PUBLIC_SITE_URL=https://hsjahisar.org.in
HSJA_RECRUITMENT_DEDUP_SECRET=
RESEND_API_KEY=
EMAIL_FROM=
HSJA_RESEND_FREE_DAILY_LIMIT=100
HSJA_RESEND_FREE_MONTHLY_LIMIT=3000
```

Keep existing `DATABASE_URL`, `DIRECT_URL`, Neon Auth values, OTP secrets, and other working application variables unchanged. Never commit `.env`, paste secrets into chat, or replace a working `.env` with the example file. Generate `HSJA_RECRUITMENT_DEDUP_SECRET` with `openssl rand -hex 32` only if one has not already been established; keep it stable across all app instances.

## Development / staging setup

1. Back up the code and the correct development database. Keep production disabled.
2. Extract the update into a new folder and copy the existing private `.env` manually; merge the recruitment variables above.
3. Create a Resend account on its free tier, add and verify the HSJA sending domain, create an API key, and set `RESEND_API_KEY` plus the exact verified sender in `EMAIL_FROM`.
4. Run `npm ci`, `npx prisma validate`, `npx prisma generate`, review the new migration, then apply it to the development database with `npx prisma migrate deploy`.
5. Run `npm run test:recruitment`, `npm run test:v15-regression`, `npm run lint` and `npm run build`.
6. Sign in as Super Admin and open `/admin/recruitment/settings`. Confirm the defaults, enter the approved salary wording and save. Keep the recruitment enabled switch off until the approved advertisement and five vacancy records are ready.
7. Publish the five organisation-wide JOB records using the approved titles and exact post counts (400, 70, 20, 8 and 2). Do not publish unapproved remuneration, reservation or role conditions.
8. In staging only, submit one synthetic application with a synthetic Aadhaar number and a masked dummy document. Confirm age boundaries, application window, five preferences, duplicate blocking, 100 KB upload checks, PDF and candidate tracking.
9. In staging, bulk schedule synthetic candidates inside the configured interview window. Confirm portal updates, Email queue behaviour, free daily/calendar-month caps, provider acceptance logs, and that SMS/WhatsApp remain manual-only.
10. Only after local and staging tests pass, management signs the final vacancy notice/privacy/retention terms, and HSJA explicitly approves launch, plan a separate production backup, migration and deployment. Do not enable production recruitment or indexing as part of this code patch.

## Validation performed in this authoring environment

- V15.3 recruitment smoke: 249 offline helper/source assertions passed.
- V15.5 recruitment smoke: 61 offline helper/date/settings/email-cap assertions passed.
- Full V15 regression runner: 17 scripts passed.
- V12 smoke was made independent of partially installed ambient `@types` packages; it passes 134 assertions.
- These are offline/helper/source checks. They do not prove Prisma schema validity, generated-client compatibility, real database migration, browser behaviour, email delivery, hosting deployment or production readiness.
- `npm ci` could not complete in this environment because the npm registry DNS request failed/timed out. Consequently `prisma validate`, `prisma generate`, full ESLint and Next.js production build were not run here. Run them locally with working network access before testing/publishing.
- No production database, hosting environment, Google Search Console, email provider account or public recruitment switch was changed.

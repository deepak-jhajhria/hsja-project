# HSJA V7 — delegated operations, homepage controls and scheduled reminders

## Baseline and safety
The latest user-uploaded V6 archive was inspected directly. It contains the root configuration files and security overrides, plus a newer local `AccountActivation` model and `20261224210000_account_activation` migration (26 baseline migrations, 46 models). This differs from the previously reported V6 release (25 migrations). All baseline migration SQL files and both package manifests are preserved byte-for-byte. No restoration from an older release, production changes, database reset, fabricated records or external service setup was performed. The archive excludes generated Prisma client, `.neon` machine metadata, TypeScript build cache, dependencies, and local secret files. Regenerate Prisma before building. Preserve local `.env` privately and compare any additional local changes before replacing files.

## New functionality (source implementation, not runtime-verified)
- `/admin/action-permissions`: Super Admin can set grouped Central Admin API action grants. Null legacy configuration preserves previous access; an explicitly empty array disables the gated API actions. Nine groups: ORGANISATION, EDUCATION, STUDENTS, STAFF, FINANCE, NGO, WEBSITE, COMMUNICATION, APPLICATIONS. 54 existing/new API permission calls across 50 route files are gated, including selected read/export endpoints. This is not a complete read-access ACL: existing admin pages, dashboard, reports and other read-only routes remain available to Central Admin. Separate branch memberships retain their independently authorised permissions. The WEBSITE group includes shared workspace registers. Use role revocation to remove central access entirely. Existing Super Admin-only routes remain Super Admin-only. Test every group with direct requests, not only UI. Changes are audited; no Super Admin capability can be revoked through this interface.
- `/branch/register-student`: opt-in via `/admin/branch-access`; active branch membership, active course, accepting batch, seat capacity, duplicate email/mobile and recorded consent checked. Creates the new student profile and pending admission atomically with audit records. Existing users are referred to central admin; no automatic confirmation, payment or login activation. New permission disabled by default. It is a minimal registration workflow, not unrestricted student editing.
- `/admin/staff-tasks` and `/staff/tasks`: private tasks assigned to active staff and branch membership, due date, staff start/submission, admin completion/revision/cancellation, latest note, status audit. Staff cannot complete their own task or update tasks belonging to other members. Legacy workspace TASK notices remain separate branch/organisation announcements. Detailed historical note versioning is not implemented.
- `/admin/branch-budgets`: annual April–March branch budget, Super Admin update only, actual posted branch-allocated NGO expense totals, Decimal remaining budget. Reporting threshold only, not a hard spend approval constraint or complete accounting. Project and branch figures overlap and should not be added together. Existing project/grant controls retained.
- `/admin/homepage-layout`: reorder or hide 13 existing blocks (some contain paired sections), restore defaults. Hero, contact, header and footer remain fixed. Existing content records stay intact. Other page layouts, fixed card copy and CTA details are not all editable. Existing homepage copy and common Green & Gold theme retained.
- `/hi/[slug]`: 9 Hindi informational pages (about, mission, objectives, initiatives, education, volunteer, collaboration, transparency and contact), with CMS targets `hi-<slug>`, links to full English pages, and sitemap entries. Hindi summaries are not a full translation of forms, dynamic course/news content or portals; global header/footer remain existing language. No new legal or programme claims introduced.
- `/admin/impact-report`: project-scoped aggregate counts of activities, completed milestones, consented present participants and volunteer minutes; private CSV export, no personal names. Counts unique within a project and not across projects; attendance does not prove impact. Limit 1,000 projects. No automatic public claims.
- `/api/system/reminder-dispatch`: optional secret-protected POST endpoint for a configured organisation; manual admin dispatch still available. Up to 50 due notices per call; transactional, unique notification ID, active membership and opt-out checks. Automated dispatch additionally rechecks author authority (COMMUNICATION grant), audits on behalf of the original author and skips revoked authors. Endpoint disabled by default. No actual external scheduler configured; no email/SMS/WhatsApp sending added.

## Scheduler configuration (optional, development first)
Set these only in private environment configuration, not source control:
- `HSJA_SCHEDULER_ENABLED=true`
- `HSJA_SCHEDULER_ORGANIZATION_ID`: actual authorised organisation UUID
- `HSJA_SCHEDULER_SECRET`: randomly generated secret of at least 32 characters; e.g. locally run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and store privately.

Configure a trusted external scheduler to send an HTTPS POST to `/api/system/reminder-dispatch` with `Authorization: Bearer <secret>` and `Content-Type: application/json`, body `{}`. Do not put the secret in a URL, logs, browser code or public config. The scheduler is not included or activated. In development verify disabled endpoint 404, wrong secret 401, correct secret only processes due records, retry/no duplicates, opt-outs, revoked authors and organisation isolation. A 409 is a safe retry condition. Monitor delivery counts and errors, and retry if more than 50 are due. Existing manual admin action remains available.

## Migration and commands
New `20261225083000_staff_budget_website_controls` migration adds `StaffTask`, `BranchBudget`, `Organization.homepageLayout`, `Branch.allowStudentRegistration`, and `OrganizationRole.actionGrants`. No prior migration edited. 27 total migration files in this package, 48 models. The latest archive included the account activation migration; actual applied status on your local database is not known from the earlier V6 terminal log. Review pending migrations before applying; do not assume only one is pending.

1. Back up existing working source and Development database. Confirm correct Development Neon branch; privately copy `.env` with `sslmode=verify-full` and correct site URL. No production migration without explicit approval.
2. `npm ci`; `npx prisma generate`; `npx prisma validate`; `npx prisma migrate status`.
3. Review all pending SQL. `npx prisma migrate deploy` on Development only; `npx prisma generate`; `npx prisma migrate status`.
4. `npm run lint`; `npm run build`; `npm audit`; `npm audit --omit=dev`.
5. `npm run dev` or `npm run start` after a successful build.
6. Run pure helper tests with Node 22+: `node --experimental-strip-types scripts/hsja-v7-smoke.mjs`.

## Required integration tests
- Verify existing account activation/local login changes and all five role login destinations; unverified new accounts, suspended users, wrong-role and cross-branch access; account activation migration if not applied.
- Central Admin default legacy access, restricted grant, empty grant, unknown keys, independent branch role, Super Admin-only route denial, role revocation, direct API call for each group. Confirm that view access is intentionally unchanged. Check revocation while requests are in flight; full security review remains required.
- Branch registration disabled; enable explicit delegation; create new pending admission; verify no portal activation; wrong branch, inactive user/course/branch, full batch, duplicate email/mobile and invalid consent denied; concurrent last seat requests; rollback of both user and admission on failure; retry duplicate request ID.
- Staff task creation, start, submission, revision, final completion, cancellation, no self-completion, wrong staff/branch, suspended or removed membership. Verify audit records and note display.
- Budget FY boundaries, exact decimal values, unallocated/void/pending expenses excluded; wrong organisation, central edit denial, updated amount. Verify project/branch totals overlap.
- Reorder/hide/restore homepage blocks, invalid/duplicate block names, hero/contact remain, content preserved. Test all eight viewports. Hindi content targets, invalid slug, language links, metadata, sitemap and responsive fonts.
- Impact report verify unique count per project, multiple activity attendance, revoked consent, cross-organisation exclusion, CSV formula escaping. Compare manually against test records.
- Manual and scheduler dispatch, author revocation, opt-out and inactive student, cancelled/future notice, concurrent dispatch, wrong/missing secret. Verify logs contain no secret.
- Regression test admissions, payments/refunds/settlement, documents, quiz/curriculum, attendance/QR, certificate, application and NGO ledger flows; mobile responsive test and PWA private cache check.

## Remaining scope — do not treat this as all 43 phases complete
- Full role/action and read-data isolation, specialised staff operational flows, complete responsive/browser verification, full security/load tests and production deployment.
- Full bilingual website/forms/portals, remaining editable static copy, complete layout/branding controls and approval workflow.
- Online payment gateway and donation payments, verified provider webhooks, reconciliation, external refunds; no provider selected or configured. No mock transaction presented as a real payment.
- Email templates and delivery logs, SMS, WhatsApp, provider approvals and live delivery; external scheduler setup and verification.
- Full accounting, advanced exam types, detailed outcome measurement and grants reporting, native Android/iOS app, monitoring and backups. These are separate deliverables, not marked complete.

## Verification performed
All baseline migration SQL files and both package manifests compared byte-for-byte. TypeScript syntax parsing and pure helper tests were run; they do not establish semantic TypeScript correctness, lint, Prisma validation, SQL execution, build or runtime security. Offline npm install failed with ENOTCACHED. Full local and browser integration testing required. No live database connection attempted.

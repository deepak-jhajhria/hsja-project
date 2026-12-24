# HSJA Version 4 — Applications, assessments and branch operations

## Baseline
This revision uses the user-uploaded, locally verified `HSJA-v3-updated-project.zip` (including the two CSV export lint fixes and npm overrides). `package.json` and `package-lock.json` are unchanged; the lockfile contains Effect 3.22.1 and MySQL2 3.25.0. All previous 22 migration SQL files are byte-identical. The user's latest terminal evidence establishes the Version 3 build/lint/audit/migrations status, not Version 4's runtime status. No live database was contacted or changed by this update. No environment credentials are included. Generated Prisma client and build artifacts are omitted so the new schema is regenerated.

## Implemented in this revision (source-level, runtime tests pending)
- Formal admission applications `/admission/apply` and vacancy-specific applications under `/career/opportunities/[id]`. Existing enquiries remain available. Public submissions validate active branches, active courses, eligible batch statuses or published organisation-scoped job records. Consent and per-IP rate limiting are required. No applications are enabled by default. After approving data collection and programme availability, use `HSJA_ONLINE_APPLICATIONS_ENABLED=true` and/or `HSJA_JOB_APPLICATIONS_ENABLED=true` in the private environment. No resume or applicant document upload is included.
- `/application-status`: reference plus a random 256-bit private tracking code required; only the SHA-256 hash is stored. Tracking returns status and application kind, not PII or internal notes. Save the code at submission; no recovery feature. Never put tracking codes in URLs or logs.
- `/admin/applications`: paginated kind/status filters and review transitions. Approval does not create an enrolment or job offer. An approved admission application can link to an existing verified admission in the same organisation and batch with matching applicant phone; an administrator must independently verify identity before linking. Existing admission and fee flows remain separate. No application status notification delivery yet.
- `/teacher/quizzes`, `/student/quizzes`: teacher creates multiple-choice quizzes for assigned batches, students in confirmed enrolments submit once, scoring happens on the server, correct answers are not sent to the student UI. Published questions are immutable, teacher can archive, student can still view own submitted result. Close date uses end of UTC date. This is a basic MCQ assessment engine, not a complete LMS/examination administration system.
- `/branch/operations`: Branch Admin can assign/unassign existing active teachers to active assigned batches, publish branch announcements and archive their own notices, view admission status counts. Scope is checked in the transaction and audited. Central admissions, finances, global roles and branch creation remain central-only.
- `/admin/notifications`: private in-app notices to an eligible active student, with history/read status and request-id deduplication; existing student notification inbox used. No external delivery or scheduler. UI lists first 500 eligible students and latest 100 notices.
- CMS workspace new FAQ category: publish additional approved question/answer records on `/faq`; default FAQ remains. Existing 16 homepage overrides retained. No new CMS schema. Additional mobile-size raster manifest icons; no offline service worker (private pages must never be cached), no native mobile app.

## Migration
`20261224150000_applications_and_assessment` adds `PublicApplication`, `AcademicQuiz`, `QuizAttempt`, indexes and foreign keys. No data resets, deletions or edits to old migration files. New models use existing Organization, Batch, WorkspaceRecord and Admission relations. Review SQL and back up Development before applying. Production requires separate approval.

## Installation and testing
1. Extract into a new folder; preserve local source, lockfile, `.env` and database backup separately. Copy the existing private `.env` only after confirming Development branch endpoints and Neon Auth environment. Keep the verified SSL settings.
2. `npm ci` (regenerates Prisma client via postinstall), `npx prisma validate`, `npx prisma migrate status` (23 files, one new pending if all prior 22 applied).
3. Review migration, then on Development only `npx prisma migrate deploy`, `npx prisma generate`.
4. `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, `npm run dev`.
5. `node --experimental-strip-types scripts/hsja-v4-smoke.mjs` checks application lifecycle; previous `hsja-v3-smoke.mjs` checks role routing/CSV helpers.
6. Test disabled flags, closed/unpublished job, invalid/foreign batch and consent rejection, applicant reference plus wrong/valid code, review transitions, no PII in tracking response, pagination and admission linking across wrong batch/phone/org. Test privacy and rate limit. Use fictitious data on Development only.
7. Test teacher quiz authoring and unauthorized batch access, no answer key in student payload, exact scoring, invalid answers, wrong enrolment, repeated/concurrent submission, archive and close dates, own result history. Test branch admin cross-branch assignment, teacher inactive, notice scope, central-only endpoints denied. Test notification repeat request, foreign student denied, own inbox/read status. Test FAQ publish/archive, website layout and prior 16 home slots.
8. Run previous full regression checklist, role negative tests and all eight target viewports. No production deployment until verified.

## Actual validation performed
- Parsed 276 application TS/TSX files: 0 syntax errors.
- 20 new pure application-state assertions and 14 previous role/CSV helper assertions passed under Node 22.
- Compared all previous 22 migration SQL files and package files against uploaded ZIP.
- Attempted offline npm installation; blocked by ENOTCACHED for eslint. No full semantic TypeScript check, ESLint, updated Prisma validation/generation, Next build, live database, browser or responsive tests executed here. User's prior results do not validate this revision. Treat this as a development candidate.

## Still remaining (not represented as complete)
- Granular per-action central permissions and full branch-managed admissions/finance; complete audit coverage of legacy mutations.
- All website static content/navigation/media admin editable, multilingual translations, approved policy/legal copy; managed media and resume/admission document upload; real content and accessibility/viewport testing.
- Subjects/lessons, structured timetable, advanced assessment policies/analytics, complete LMS; QR student ID/attendance; certificate signing (previous approved issuance and verification retained).
- Gateway fee/donation collection, signed webhooks and reconciliation; accounting, budget approvals, specialised grant/CSR, volunteer/beneficiary outcomes and donor receipts.
- Notification preferences/automation, email events, configured SMS/WhatsApp; PWA install testing/native application.
- All production credentials, backup/recovery, load/security/runtime testing, domain/Vercel deployment. Do not claim launch readiness from a clean syntax check.

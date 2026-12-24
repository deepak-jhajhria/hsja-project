# HSJA operational expansion — revision 3

## Baseline and safety
This source package is based on the available `HSJA-updated-project.zip` from the previous revision. No newer local upload was present in the working environment. If local code has been changed since that ZIP, merge or compare before replacing the folder. Existing 21 migrations are byte-identical. The only new migration is `20261224133000_operational_workflows`; it adds 6 models, enquiry assignment and public contact approval. No live database was touched. No packages were upgraded and no production credentials are included.

## Requested changes
- `/auth/admin`, `/auth/student`, `/auth/teacher`, `/auth/staff`, `/auth/branch` provide dedicated login interfaces; `/auth/sign-in` remains a generic entry point. Links are available from the public header. The same Neon Auth identity provider remains in use. Each requested role is checked against server-returned active HSJA roles before navigation; protected pages and API handlers still check authorization.
- Profile sync previously rejected every unverified email, including existing linked accounts, while the admin layout accepted an active user matched by immutable `authUserId`. This revision aligns those checks: already-linked active accounts are resolved by that ID; **new email-based linking still requires verified email**, and existing links cannot be overwritten by another auth identity. This does not change Neon Auth's own verification policy. If the user is not already linked, they must verify their email. Successful login performs a full navigation to the selected portal rather than relying on the old router refresh sequence.
- NGO-first homepage: social welfare, rural development, participation, transparency and mission precede the education programme. No fabricated impact figures or stock images presented as actual events. All 16 homepage section headings and main body text can be overridden by publishing a `WEBSITE_SECTION` workspace record with target `home-hero`, `home-about`, `home-mission`, `home-journey`, `home-objectives`, `home-initiatives`, `home-impact`, `home-values`, `home-education`, `home-career`, `home-team`, `home-events`, `home-news`, `home-join`, `home-faq`, or `home-contact`. The newest published record for each slot wins; archive it to revert to default. An optional approved image is rendered for the hero. Existing generic `home` content blocks remain supported. Fixed navigation, cards, FAQ items and CTAs are still code-defined.
- `/courses/[code]` and other public pages use consistent green/gold design tokens. Course details, SEO, syllabus, fees and route codes are retained.
- Organisation settings now have an explicit publish-contact toggle. It defaults to private; approve verified office details before displaying them. Placeholder information is not published. The former hard-coded office/legal contact card is replaced with approved database values.
- Student sidebar and role login layouts have responsive improvements. New pages use shared theme classes and responsive layouts. No eight-viewport browser validation was performed.

## Added operational workflows
- `/admin/ngo`: organisation-scoped private project/budget records; volunteer, donor, beneficiary and partner records; donation and expense ledger with decimal amounts, audit, unique request-derived references, Super Admin voiding with reason; CSV export. This is not double-entry accounting, tax-deductibility or a donation gateway. Never enter sensitive identity/health details. No fake data seeded.
- `/teacher/learning`: assigned-batch teacher publishing of materials, timetable notices and assignments; submission review and score/feedback. `/student/assignments`: student-owned submissions, deadlines and grades. All operations check scope; no quiz engine or file submissions yet.
- `/admin/contact-messages`: active staff assignment, recent contact history and export. `/staff/enquiries`: only assigned enquiries, status/follow-up/contact note updates. Exports contain limited fields, max 10,000 rows; access restricted to central administration.
- `/admin/credentials`: Super Admin-only completion record issue/revoke. Issuance disabled unless `HSJA_CERTIFICATES_ENABLED=true` after policy approval. Only completed admissions can receive a record. `/student/credentials`: private printable internal student identity and completion record. `/verify/[code]`: random-code validity check exposes course and issue date only, no student name or admission details. It confirms record existence, not the identity of a presenter or accreditation. QR encoding and digitally signed certificates are not implemented.
- `/admin/analytics`: real course admission counts, enquiry category/status counts, private programme participation and attendance counts. This is not an impact measurement or conversion report.
- Revised branded web manifest and icon; native mobile app and offline service worker are not included.

## Setup — Development only
1. Back up current source and Development database; compare any local edits. Extract into a new folder. Copy your existing `.env` privately (not supplied here).
2. Confirm both `DATABASE_URL` and `DIRECT_URL` refer to the Development branch, and Neon Auth is configured for that environment.
3. `npm ci`
4. `npx prisma validate`
5. `npx prisma migrate status` (expect 22 migrations on disk, one pending if revision 2 is fully applied).
6. Review `prisma/migrations/20261224133000_operational_workflows/migration.sql`. After confirming backup and Development branch, `npx prisma migrate deploy` and `npx prisma generate`.
7. `npm run lint`, `npm run build`, then `npm run start` (or `npm run dev` for development). Never reset the production database. Do not run production migration without separate review and approval.
8. Optional pure helper smoke check: `node --experimental-strip-types scripts/hsja-v3-smoke.mjs`.

## Testing checklist for this revision
- Sign in through each dedicated path with a matching role; correct URL after login; already-linked active admin with the reported verification discrepancy; new unverified email cannot link; wrong role denied; suspended user denied; logout and password reset; unauthenticated direct portal URLs lead to role login; direct protected API attempts denied. Verify cross-organisation and cross-branch negative cases.
- Mobile and desktop website menus; home slots draft/published/archived and approved hero image; approved contact flag toggling; existing news, CMS and all three course detail pages. Check sizes 320, 375, 430, 768, 1024, 1366, 1440, 1920 px.
- Teacher assignment required, unauthorized batch publish/review rejected, student cannot read/submit for another enrolment, due date enforced, graded submission cannot change. Existing attendance and student fee/portal tests still required.
- Admin creates NGO project, records volunteer/beneficiary with consent, donor and actual test transaction; invalid monetary amount rejected; repeat request cannot duplicate same reference; Super Admin voids with reason; Central Admin cannot void; CSV quoting/formula injection; counts and amounts reconcile.
- Assign enquiry to active staff; staff can follow up own records only; change assignee and reject previous staff access; activity history; exports.
- Certificate issuance disabled by default; after approval/configuration issue for completed test admission, reject duplicate/unfinished admission, student sees own credential only, revoke, public verify returns invalid; public verifier leaks no names.
- Existing core flows: admissions and batch capacity, payment/refund reconciliation, student document permissions, profile/email requests, news archive/restore, CMS slugs, SEO, production build, live deployment and production backup/SSL.

## Actual verification performed
- 258 application TypeScript/TSX files parsed by the available TypeScript syntax parser, zero syntax errors. Not a full semantic typecheck.
- 14 pure-function assertions for role routes and CSV escaping passed under Node 22.
- All 21 existing migration SQL files preserved byte-for-byte.
- Offline dependency installation attempted, blocked by ENOTCACHED for ESLint. Prisma validation/generate, lint, Next.js build, live database and browser tests were not run for this revision. Prior user-confirmed working status applies to the earlier revision only. This is an unverified source revision, not a release-ready deployment.

## 43-phase status after this revision
All source changes below require regression testing; no phase is declared verified simply because a route exists.

| Phase | Source-level status / remaining work |
|---|---|
| 01 Technical stabilisation | Existing baseline worked per user; updated build/schema, SSL, backup validation pending. |
| 02 Security/roles | Dedicated role login, active role checks and linked identity sync fixed; per-action policy, exhaustive API tests and CSP pending. |
| 03 Organisation | Settings and approved public contact publication; verified documents/logo and organisation document storage pending. |
| 04 Branch | Existing CRUD and scoped read-only branch overview; full branch-admin mutation workflows pending. |
| 05 Courses | Existing catalogue/editor and consistent detail theme; approved actual catalogue and QA. |
| 06 Batches | Existing CRUD/teacher assignments; structured scheduling and capacity regression testing. |
| 07 Admissions | Existing admin enrolment workflow; formal applicant application and tracking pending. |
| 08 Students | Existing profiles/docs plus private ID; full history and QA pending. |
| 09 Fees/refunds | Previous settlement and integrity changes retained; reconcile and test. |
| 10 Theme | Improved role screens, homepage, dynamic course detail and public colors; browser QA pending. |
| 11 Public website | NGO-first homepage and 16 editable copy slots, approved contact publication; remaining static copy and final approval. |
| 12 Enquiries | Assignment, history, staff follow-up, CSV added; delivery automation pending. |
| 13 Admin | Added NGO operations, credentials and analytics; component-specific QA. |
| 14 Student | Assignments/grades and credential pages added; runtime ownership tests pending. |
| 15 News/CMS | Existing publishing, workspace slots; full page-section builder, preview and managed media upload pending. |
| 16 Reports | New organisation analytics and operational ledger export; advanced date/course revenue and conversion reports pending. |
| 17 Audit | New workflow audit events; legacy coverage incomplete. |
| 18 SEO/responsive | Public themes, noindex and navigation improved; responsive, accessibility, domain and performance checks pending. |
| 19 Testing | Syntax and helper checks only; full local testing pending. |
| 20 Deployment | Not performed; separate production configuration and approval needed. |
| 21 Teacher portal | Scoped learning publishing/grading added; broader academic profile/reports pending. |
| 22 Staff portal | Scoped enquiry follow-up added; individual task completion and HR details pending. |
| 23 Attendance/timetable | Previous attendance and teacher timetable notices; structured scheduling, corrections and QR pending. |
| 24 Events/gallery | Previous published records retained; managed file storage, categorisation/optimization pending. |
| 25 Notifications | Prior in-app foundation retained; preferences and provider delivery pending. |
| 26 Advanced enquiries/documents | Enquiry assignment/history/export implemented; full secure org/staff document workflow pending. |
| 27 Recruitment | Existing approved opportunity publishing/common interest form; vacancy-specific tracking/resume uploads pending. |
| 28 Volunteers | Private structured volunteer register with project link; multi-project assignments/hours/history pending. |
| 29 Donors | Private donor register + donation ledger; compliant receipts and gateway pending. |
| 30 NGO projects | Structured objective/location/status/date/budget and participants/ledger linkage; advanced milestones/team workflow pending. |
| 31 Beneficiaries/impact | Structured private beneficiary records/consent; validated outcome measurement pending. |
| 32 Expenses/finance | Operational decimal expense ledger, audit, void and export; full accounting and budget approvals pending. |
| 33 CSR/grants | Partner register, existing generic CSR/grant/report content; specialised grant workflow pending. |
| 34 Advanced LMS | Text assignment submission/review and learning resources; subjects/lessons/quizzes/file uploads pending. |
| 35 Online payments | Not implemented; requires approved gateway, real credentials, signed webhooks/reconciliation. |
| 36 Certificates | Approved issue/revoke/verification and print record source; policy/configuration, signatures and QA pending. |
| 37 Digital student ID | Private printable ID source; QR issuance and secure validation pending. |
| 38 Advanced attendance | Manual attendance retained; secure QR flow pending. |
| 39 Multilingual | Existing font/config only; full translated experience pending. |
| 40 Mobile app | Responsive web + manifest/icon, not native mobile app. |
| 41 Automation | Staff follow-up dates/history and prior notification foundation; scheduler/external integrations pending. |
| 42 Analytics | Actual counts added; advanced analytics and outcome/conversion validation pending. |
| 43 Scaling | Existing indexes + new model indexes; load testing, observability, storage scaling and production monitoring pending. |

This revision is substantial further development, not completion of every 43-phase requirement. Preserve the existing stable baseline and test before merging or deploying.

# HSJA source expansion — December 24, 2026

## Read before replacing the project

This is an **untested source-code expansion**, based on the supplied `hsja-project.zip`. It is not a finished production release or a claim that all 43 phases are implemented. The previous successful build applied to the original ZIP only. The existing app, package versions, authentication provider, payment/refund tables and original 20 migration directories are retained. The new migration adds four models (WorkspaceRecord, AuditLog, AttendanceRecord, Notification), a STAFF branch role, new enquiry statuses, and scoped enquiry/content fields. No database command, deployment, or external provider setup was performed.

## Run locally

1. Back up your existing Git working tree and `.env`. Extract this ZIP into a separate folder. Do not overwrite the original without a backup. Copy your own existing `.env` into the extracted root. No actual credentials are included.
2. Confirm `DATABASE_URL`, `DIRECT_URL` and the Neon Auth configuration point to **Development**, not Production. If you have exactly one Organization row, the new public content/enquiry code uses it. If there are multiple, set `HSJA_PUBLIC_ORGANIZATION_ID` to the approved public organisation UUID and review legacy unassigned enquiries manually.
3. Run `npm ci`, then `npx prisma generate` and `npx prisma validate`. The generated client in the old ZIP was deliberately omitted: it is stale after the schema change. The package's postinstall script also runs Prisma generate.
4. Review `prisma/migrations/20261224120000_workspace_expansion/migration.sql`. Run `npx prisma migrate status`. Once you have confirmed the Development database and reviewed the additive migration, run `npx prisma migrate deploy` **on Development only**, then `npx prisma generate`.
5. Run `npm run lint`, `npm run build`, then `npm run dev` (or `npm run start` after a successful build). Use the test checklist. Do not deploy or run production migrations before testing and approval.

If any command fails, keep the error output (remove credentials). Do not use `prisma migrate reset`, force-reset, or delete migration history. The newly added audit/notification writes are intentionally transactional, so the new migration must be applied before using updated admission, payment, refund and other new workflows.

## What has been added

- `/admin/organisation`: edit existing internal organisation contact/profile fields.
- `/admin/roles`: Super Admin-only grant/revoke of existing Central Admin role, with audit trail. Existing branch membership form supports STAFF. Existing admin APIs still use their existing central role checks; no blanket permission widening.
- `/admin/assignments`: assign/remove teachers through existing BatchTeacher relation, checking active teacher membership in the batch branch.
- `/branch`, `/teacher`, `/staff`: role-scoped portals; branch portal is a read-only overview, teacher can record attendance for assigned running batches, staff sees scoped notices/tasks. Login redirects updated. Dedicated branch-level write APIs and custom per-action permission policies are not implemented.
- `/teacher/attendance/[id]`, `/student/attendance`, `/admin/attendance`: real daily attendance rows, scoped access, explicit present/absent/leave, and latest-record view.
- `/student/resources`: published branch/batch-scoped notices, text timetable, study materials/notes, assignment instructions and support guidance. These are content records, not an advanced LMS or file-submission system.
- `/student/notifications`: in-app records and read/unread state for admission status and payment changes. Email/SMS/WhatsApp delivery and additional notification events remain unverified or unimplemented.
- `/admin/documents`: authorised scoped download of existing private student document records, logged and rate-limited.
- `/admin/payment-settlement`: pending payment completion/failure/cancellation, serializable balance checks and receipt generation. Existing payment/refund creation and processing get audit writes. No payment gateway or real funds transfer is included.
- Admission confirmation rechecks active batch/course/branch/student, capacity, prevents suspended membership reactivation, and reactivates an inactive student membership where allowed. Serializability and audit logging added.
- Expanded existing `ContactMessage` model and form: mobile required, email optional, category, qualification, consent, source page, reference ID, organisation scope, searchable paginated inbox, statuses, internal notes and follow-up date. Existing NEW/READ/RESOLVED remain valid. Legacy records are backfilled if there is exactly one organisation. Multiple-organisation legacy records remain unassigned for manual review, not deleted.
- `/admin/workspace`: database-backed create/edit/publish/archive for website sections, events, gallery, notices, timetable text, material text, assignment instructions, verified opportunities, career resources, staff tasks, and private organisational registers. Public records use the configured HSJA organisation and published status. It is a shared basic text register, not a full donor, grant, HR, accounting, beneficiary, or project-management subsystem. Draft examples are in `docs/HSJA-DRAFT-CONTENT.json` (not automatically inserted or published).
- `/events`, `/events/[id]`, `/career/opportunities/[id]`, `/objectives`, `/volunteer`, `/collaboration`: public pages; gallery retains original news images and adds published gallery records. Career retains existing guidance and adds approved opportunities/resources. Job interest uses the common enquiry form, not a formal application/resume workflow.
- Existing WebsitePage CMS manages approved policy slugs (`privacy-policy`, `terms-and-conditions`, `disclaimer`, `refund-policy`); when not published, routes display a clear approval-pending message rather than fake legal policies. Existing static content remains in source; additional page-specific blocks are admin-editable, but not every existing static sentence or layout can be edited from admin yet.
- Responsive admin navigation, mobile menu, additional admin links, student navigation, common theme tokens, consistent organisation spelling, actual Inter font variable, private no-index metadata, reserved CMS slugs, expanded sitemap. These are source-level changes; viewport testing is not done, and old components may still contain styling inconsistencies.

## 43-phase status

All implementation statuses below are **source-level and unverified**, not production-ready. 'Partial' may include a substantial real implementation, but does not mean complete.

| Phase | Status | Remaining work / limitation |
|---|---|---|
| 01 Technical stabilisation | Partial | Previous build passed; new Prisma validation, lint/build, SSL, backups and runtime checks pending. |
| 02 Security, roles & permissions | Partial | Scoped new portals and central role editor added; custom per-action permissions, existing API regression audit, branch-admin writes and CSP enforcement pending. |
| 03 Organisation management | Partial | Settings editor added; verified legal details, logo, public contact publishing and organisation document workflow remain. |
| 04 Branch management | Partial | Existing CRUD preserved; read-only scoped branch portal added; full branch operations and testing pending. |
| 05 Course management | Existing/partial | Existing catalogue and editor retained; approved three course records and fees/durations, FAQ/media refinements pending. |
| 06 Batch management | Partial | Existing batches plus teacher assignment and attendance; scheduling and lifecycle tests pending. |
| 07 Admission management | Partial | Existing workflow hardened, enquiries integrated; formal applicant review/status/document uploads not implemented. |
| 08 Student management | Partial | Existing records and private document admin download; data history and filters/testing pending. |
| 09 Fees, payments & refunds | Partial | Settlement and audit/notifications added; financial reconciliation, concurrency and refund-policy validation pending. |
| 10 Central design system | Partial | Shared tokens, fonts and responsive shell improved; component-by-component visual consistency testing pending. |
| 11 Public website | Partial | Additional pages, records and policy links added; approved content, image optimization and responsive QA pending. |
| 12 Enquiries | Partial | Structured submission, notes, follow-up, filters, pagination; staff assignment, history, export and delivery confirmation pending. |
| 13 Admin dashboard | Partial | Grouped mobile-friendly navigation and new screens; all metrics and dashboard responsive testing pending. |
| 14 Student portal | Partial | Existing self-service plus attendance, resources and notifications; detailed regression testing and advanced learning features pending. |
| 15 News & CMS | Partial | Existing publishing retained; reserved slugs and page-specific content blocks; full section editing/preview/media upload pending. |
| 16 Reports & analytics | Partial | Existing finance reports and new attendance report; course/enquiry conversion analytics and exports pending. |
| 17 Audit logs | Partial | Real logs for new workspace, role, assignment, attendance, document download, enquiry, admission, payment and refund operations; legacy mutation instrumentation incomplete. |
| 18 SEO/performance/responsive | Partial | Expanded sitemap, theme and private noindex; browser testing, actual canonical domain and performance pending. |
| 19 Final testing | Pending | Syntax parser only; no functional test, lint/build or live checks on this revision. |
| 20 Production deployment | Pending | No Vercel deployment, domain, production DB or migration changes. |
| 21 Teacher portal | Partial | Scoped batch/student view, notices, attendance; teacher-authored learning uploads and complete profile/report management pending. |
| 22 Staff portal | Partial | New STAFF role, scoped tasks/notices and profile summary; individual task assignment/status, HR details pending. |
| 23 Attendance & timetable | Partial | Daily attendance works at source level, timetable text notices; structured scheduling/correction reports pending. |
| 24 Events & gallery | Partial | Published CRUD records, event detail, image URL gallery; managed secure media uploads, optimization and full categories pending. |
| 25 Notifications | Partial | Real in-app admission/payment notifications and read state; broader events, preferences, actual external delivery pending. |
| 26 Advanced enquiries/documents | Partial | Notes and follow-up, existing private student documents and admin download; full document register/history and staff assignment pending. |
| 27 Career/recruitment | Partial | Published opportunities and detail, common interest form; vacancy-specific application/resume tracking missing. |
| 28 Volunteers | Basic register only | Structured profiles, consent, activity assignment and reports not implemented. |
| 29 Donors/donations | Basic register only | Actual donation transaction ledger and approved receipts not implemented. |
| 30 NGO projects | Basic register only | Structured project workflows, budgets, team assignment not implemented. |
| 31 Beneficiary/impact | Basic register only | Structured participation/outcome tracking not implemented. Do not store sensitive beneficiary details in generic records. |
| 32 Expenses/finance expansion | Pending | Dedicated accounting/expense/budget transactions and exports not implemented. |
| 33 CSR/grants | Basic register only | Structured collaboration, grant workflows and annual reporting not implemented. |
| 34 Advanced LMS | Partial foundation only | Text materials/instructions; no subject/lesson system, submissions, tests, grading or advanced progress. |
| 35 Online payments | Pending | Requires approved gateway, credentials, verified webhooks/reconciliation. |
| 36 Digital certificates | Pending | Requires approved issuance policy, signing/verification. |
| 37 Digital student ID | Pending | QR identity design, token privacy and verification required. |
| 38 QR attendance | Pending | Manual attendance foundation only; secure QR flow missing. |
| 39 Multilingual website | Pending | Existing font/dependency retained; translation catalog and locale routing not implemented. |
| 40 Mobile application | Pending | Responsive web is not a native mobile application. |
| 41 Automation | Pending/partial | Follow-up date storage and in-app notices only; schedulers, messaging integrations missing. |
| 42 Advanced analytics | Partial foundation | Existing dashboard/reporting and attendance view; advanced analytics missing. |
| 43 Scaling | Pending/partial | Existing indexes and some limits retained; load tests, storage strategy, monitoring and production scale work pending. |

## Safety and release restrictions

- Lorem ipsum and 0000 are draft placeholders only. They are not actual phone numbers, monetary amounts, account details, dates, registrations or legal statements. Public workspace publishing rejects common placeholder text. Existing public legal claims and course details must be verified by HSJA before deployment. No fictional beneficiaries, transactions, jobs or staff records were seeded.
- Do not widen legacy central admin API permission checks to include branch roles. New branch portals deliberately have separate scoped queries. Role/membership changes, existing financial calculations, content publishing and every protected endpoint require independent negative tests.
- Public image URLs are admin-authorised inputs; no media upload provider is configured. Do not link private documents as public images. Existing CSP remains report-only.
- Existing original 20 migrations must remain unchanged. Backup before migration, no destructive reset. The migration is additive except the intended relaxation of ContactMessage.email nullability; it preserves existing data and adds scope backfill where unambiguous.
- No secrets, real account credentials or live data are included. External providers, official information, production deployment and responsive validation must be done locally.

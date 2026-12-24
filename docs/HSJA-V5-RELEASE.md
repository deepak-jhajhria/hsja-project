# HSJA Version 5 — Delegated branch operations, CMS and learning expansion

## Baseline and verification
- Based on the exact user-uploaded `HSJA-v4-updated-project.zip`. V4 installation, Prisma validation, application of 23 migrations, clean lint/build (143/143 page generation tasks) and zero npm audit findings were reported by the user. The V4 manual checklist was marked complete by the user; no independent runtime evidence was collected here.
- Existing package.json and package-lock.json preserved byte-for-byte, including `effect` 3.22.1 and `mysql2` 3.25.0 overrides. Do not run `npm audit fix --force`.
- No database was contacted or modified by this revision. All old 23 SQL migration files are unchanged. New migration `20261224170000_presentation_curriculum_attendance` is additive; all delegation flags default false.
- Updated schema adds six models: MediaAsset, CourseSubject, CourseLesson, LessonProgress, AttendanceSession, ApplicationResume. Existing Organization receives nullable websitePresentation JSON; Branch receives two false-by-default delegation flags. No new package dependency. The QR encoder is vendored from the locally installed qrcode-terminal package's `vendor/QRCode` directory; copyright notices and Apache/MIT license text retained. ESLint ignores only that vendored directory. The local CommonJS files were renamed to .cjs and internal require references adjusted. No third-party QR service receives student data.
- Local syntax checks and pure helper tests passed. QR image matrix was decoded successfully with an independent OpenCV decoder for a test URL. `npm ci --offline --ignore-scripts` failed ENOTCACHED (eslint package not cached); therefore fresh Prisma generation/validation, semantic TypeScript, lint, production build and actual workflow tests remain user-side tasks. Earlier V4 build success does not certify V5.
- Removed generated Prisma client and TypeScript build cache; regenerate with the pinned existing Prisma toolchain. Removed local .neon binding and .bak files. No .env, secret credentials, node_modules, .next, or .git in delivery. Copy your local .env privately; do not send it.

## Functional changes

### Branch delegation
- Super Admin `/admin/branch-access` enables or revokes two grants per branch: confirmation of a pending admission; creation of a pending payment request. They default disabled. Grant changes are audited. A user must have an active Branch Admin membership in an active branch. Central Admin is not permitted to set delegation flags.
- `/branch/admissions` shows scoped recent admissions and fee balances, net collected, refunds and pending requests. It never displays other centres. Uses existing `/api/admissions/[id]` and `/api/payments` with transaction-time scope and membership checks; central behavior retained. Confirm-only mutation checks active course/batch/account, capacity and student membership. Pending payment requests use a client request UUID for idempotency and subtract other pending requests from available balance; settlement and refunds remain central. Central payment settlement continues revalidating the payable balance. No online money movement, no branch refund authority, no general student creation or cancellation privilege. Grants are coarse per branch, not a universal action-permission system.

### Website presentation and media
- `/admin/website-settings`: editable order/labels for up to eight header links (Home required), up to three footer groups (ten links each), and tagline, with fixed approved public route list, safe fallback, reset and audit. Portal login options and legal links remain fixed. Existing dynamic content, homepage and FAQ management retained. This is not a complete visual page builder, full navigation tree or bilingual translation system. Some static website cards and page layouts remain code-defined.
- `/admin/media`: upload approved JPEG/PNG images as draft; preview is admin-only; edit alt text and publish/archive. 1 MB per image, 500 records and 100 MB total per organization. Only published assets from configured public organization are served at `/api/media/{id}`; copy this URL into existing CMS image fields. The image signature check is not antivirus or full image decoding. Remove EXIF/private metadata and obtain permission before upload; do not upload student documents or private records. Archived assets remain stored and cannot be publicly fetched, but existing CMS references must be updated manually. Publicly downloaded copies cannot be revoked. Media is DB-backed; plan managed object storage before large usage.
- Dynamic CMS page styling aligned with HSJA theme; mobile navigation scrolls and student sidebar sticks/scrolls on desktop. Browser viewport verification required.

### Curriculum
- `/admin/curriculum` creates/updates ordered course subjects and text lessons with draft/published/archive lifecycle. Course catalogue remains shared as in baseline; subjects are explicitly organization-scoped. Existing batch materials, assignments and quizzes remain unchanged. Admins manage common curriculum, teachers read published content for assigned courses at `/teacher/curriculum`, students read published curriculum for own confirmed/completed admissions at `/student/curriculum` and mark/reset their own lesson progress. Student reading progress is self-reported and is not grading or automatic certification. No multimedia upload in curriculum; no new exam formats.

### QR attendance and credentials
- Teacher's existing batch attendance page can open/rotate/close a five-minute session for an assigned running batch on the current IST day. Only token hash stored. Opening a new session closes earlier active sessions for that batch. Students sign in first, scan a QR containing the URL fragment, or type the token at `/student/check-in`. API validates active session/date, teacher assignment, student membership, single confirmed admission, batch scope. Existing PRESENT is idempotent; existing ABSENT/LEAVE must be corrected manually by teacher, not overwritten. Daily attendance uniqueness remains unchanged. Token sharing is possible; this is supervised check-in, not geolocation/biometric proof. Manual attendance remains available.
- Printable student identity card has QR and internal reference. `/identity-check` returns minimal active identity details only for authorized central/branch administrators with permitted scope. QR is not proof of identity; compare cardholder to record. Public certificate verifier still omits student name and QR checks existing record validity. Certificates remain approval/feature-flag controlled. If NEXT_PUBLIC_SITE_URL is not set, credentials encode a reference instead of a clickable absolute URL; set a reachable HTTPS site URL for production and a network-reachable URL when testing with a phone. Do not put localhost in QR links intended for a different device.

### Recruitment resume
- Existing job application success page links to `/career/resume`. Optional private PDF up to 1 MB, only for pending job applications, verified by reference and private tracking code, explicit consent, rate/size/org quota. Enable only after policy approval with `HSJA_JOB_APPLICATIONS_ENABLED=true` and `HSJA_RESUME_UPLOADS_ENABLED=true`. Admin download is attachment only and organization scoped; Super Admin can explicitly delete resume using DELETE confirmation and an audit entry. No public URL or resume preview. Signature check is not malware scanning; scan downloads and establish retention policy before live use. No sensitive IDs or bank details. Maximum 500 resumes and 100 MB per organization. Application workflow remains unchanged.

### PWA
- Existing manifest/icons preserved; production-only service worker registers on secure origins and stores only a static offline notice. No API, private page or student records deliberately cached. Normal online operation remains required. Browser installability, offline behavior, updates and authenticated cache behavior need device testing. No dedicated native app.

## Required installation and verification (Development ONLY)
1. Backup working V4 source and development database. Review new migration and confirm DATABASE_URL/DIRECT_URL point to Development; preserve `sslmode=verify-full` and Neon Auth config. Copy `.env` privately; keep existing feature flags.
2. `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`. Expect 24 local migrations, only new V5 migration pending if V4 fully applied.
3. With development backup and migration reviewed, `npx prisma migrate deploy`, `npx prisma generate`, `npx prisma migrate status`.
4. `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`.
5. `node --experimental-strip-types scripts/hsja-v5-smoke.mjs` on Node 22; previous scripts may also be run. These are not database tests.
6. `npm run dev`; for production-mode PWA test use `npm run build` and `npm run start`.
7. Complete regression and negative tests below before production migration or launch. Do not apply production migration without explicit approval.

## V5 manual acceptance tests
- Separate admin/student/teacher/staff/branch logins, logout, wrong-role access, inactive users, redirects; existing CRUD and fee/refund settlement.
- Super Admin grants both actions on Branch A only; Branch Admin of A sees A admissions; B ID tampering returns denial; no grants = no mutations, revoked membership/grants = denial, central roles unchanged. Pending admission confirm respects capacity, inactive/suspended student, incompatible membership and concurrent updates. Reject completion/cancellation or completed payment submission from branch. Retry same payment UUID: one payment only. Central settlement reconciles balance, and refunds remain central.
- Website settings reorder/rename, invalid routes/script text/duplicate URLs rejected or rendered as text, restore defaults, desktop/mobile menu and footer/policy links. Public organization scope must be configured correctly.
- Upload allowed image; draft preview admin only, direct public draft/archived URL 404; published image visible via CMS. Test MIME mismatch, oversized image, unauthorized admin and cross-organization scope. Confirm image metadata stripped before publication.
- Curriculum: create draft subject/lesson, publish both; student and teacher see only matching course/organization, not drafts; other admission/lesson IDs denied. Complete/reset progress; verify assignment/quiz flow unaffected.
- QR: assigned teacher opens session; unauthorised teacher denied; correct student check-in works once; wrong batch/account denied; expiry/close/rotation tested; IST midnight, duplicate attempts, manual ABSENT/LEAVE not overwritten; manual corrections remain available. Decode QR from phone with reachable URL. Verify admin identity scope and anonymous API denied; certificate revocation invalidates public verification.
- Resume: flag disabled rejected, valid pending JOB reference/secret accepts PDF, invalid code or admission reference rejected; after review upload/replacement denied; PDF downloads attachment only within org; deletion Super Admin only; oversized file rejected. Establish scanning and retention before public launch.
- PWA: production build + secure origin, install via browser if supported, offline notice shown, no private responses in service-worker caches. Login/logout and update behavior tested. Do not promise offline portal use.
- Viewports 320, 375, 430, 768, 1024, 1366, 1440, 1920; keyboard focus, menu, overflow, touch controls, long Hindi/English text, print cards and certificate. Check cache behavior, auth, protected routes, actual data and production database before deployment.

## Original 43-phase status after V5 (code availability, not V5 runtime certification)
| Phase | Current status / limitation |
|---|---|
| 1 Technical stabilisation | V4 verified; V5 build/audit pending, old npm peer warnings remain |
| 2 Security & permissions | Scoped delegation added; granular RBAC, comprehensive security tests pending |
| 3 Organisation management | Existing settings + presentation; advanced branding/official details pending |
| 4 Branch management | Delegated confirm and payment requests added; full student CRUD/batch creation/refund management not delegated |
| 5 Courses | Existing catalogue and curriculum; approved real details needed |
| 6 Batches | Existing workflows, assignment and attendance; test |
| 7 Admissions | Public applications + delegated confirm; central-managed formal registration, full workflow test |
| 8 Student management | Existing profiles/requests/documents; test |
| 9 Fees/payments/refunds | Existing manual flow + pending requests; gateway pending |
| 10 Central design system | Common tokens, layout improvements; full visual QA pending |
| 11 Public website | NGO focus, 16 sections, navigation/footer, FAQs, media; static content remains |
| 12 Enquiries | Existing follow-up and exports; test |
| 13 Admin dashboard | Existing modules, added management routes; test |
| 14 Student portal | Curriculum, QR check-in and identity added; test |
| 15 News/CMS | Existing CMS + media + presentation; full visual builder pending |
| 16 Reports/analytics | Existing baseline; curriculum/NGO financial advanced reports pending |
| 17 Audit & technical | New changes audited where applicable; comprehensive audit/access review pending |
| 18 SEO/responsiveness | Existing metadata, noindex new private pages; full browser/a11y QA pending |
| 19 Regression testing | V4 user checked; V5 pending |
| 20 Production deployment | Not done; approval/config required |
| 21 Teacher portal | Existing learning/quiz/manual attendance + curriculum and QR session; test |
| 22 Staff portal | Existing tasks/enquiries; full operations delegation pending |
| 23 Attendance/timetable | QR/manual attendance; timetable notice baseline, advanced scheduling pending |
| 24 Events/gallery | Existing public records, media library; full event workflow pending |
| 25 Notifications | Existing in-app; preferences/automated messages pending |
| 26 Advanced enquiries/documents | Existing plus private job resumes; larger secure storage/scanning pending |
| 27 Recruitment | Existing applications + resume upload; interview/scheduling workflow pending |
| 28 Volunteers | Basic private register; volunteer application/participation workflow pending |
| 29 Donors | Basic private register and donation ledger; formal donation receipts/tax eligibility pending |
| 30 NGO projects | Existing project register/budget; activities/milestones pending |
| 31 Beneficiary & impact | Existing private records; impact evaluation workflows pending |
| 32 Expenses & finance | Existing ledger/budget; approvals/full accounting pending |
| 33 Collaboration/CSR/grants | Basic register; specialised grant funding/utilisation pending |
| 34 Advanced LMS | Subjects/lessons/progress + existing assignments/quizzes; advanced exams pending |
| 35 Online payments | Not implemented; provider configuration and secure webhook integration pending |
| 36 Certificates | Existing issuance/revocation + QR; advanced template/export policy pending |
| 37 Student ID | QR and private verifier implemented; test |
| 38 QR attendance | Time-limited supervised check-in implemented; test |
| 39 Multilingual | Not complete; Hindi font supported, full translations and locale routes pending |
| 40 Mobile app | PWA offline notice/manifest implemented; native app not built |
| 41 Automation | Notification preferences/scheduled job automation pending |
| 42 Advanced analytics | Existing baseline; richer reports pending |
| 43 Scaling | Bounded database media; hosting, backups, monitoring, load/retention strategy pending |

This is a meaningful V5 source update, not completion of all 43 phases. No fabricated provider success, legal details, official content, or financial data. External configuration and production work require separate approvals and live verification.

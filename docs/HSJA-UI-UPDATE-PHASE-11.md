# HSJA Release QA — Phase 11

## Objective
Verify release readiness across the public website and the Admin, Branch, Teacher, Staff and Student portals. This phase adds repeatable source/contract regression checks and establishes an explicit browser QA gate without changing production data or deployment settings.

## Phase 11 changes
- Add `scripts/hsja-phase11-release-smoke.mjs` and `npm run test:phase11`.
- Extend `.github/workflows/ui-quality.yml` so the Phase 11 checks run on pushes to `ui-complete-update`, pull requests to `main`, and manual workflow dispatch.
- Verify the app route inventory and required public, authentication and portal entry points.
- Verify central page/API permission invariants: active user, unambiguous organisation scope and delegated action grants.
- Exercise the actual `proxy.ts` perimeter using mocked NextResponse: cross-site/cross-origin mutations, malformed origins/content lengths, oversized JSON/media bodies, unsupported content types, API no-store headers and Neon Auth route exclusion.
- Verify response security headers and private-route no-index policy.
- Exercise offline deployment-policy fixtures for staging indexing, canonical public origin, side-effect approval and secret-like `NEXT_PUBLIC_*` names.
- No third-party test dependency was added.

## CI verification
The new job step runs after the existing TypeScript, ESLint, design-system, recruitment and V15 regression steps.

Run locally:
```bash
npm ci
npx prisma generate
npx tsc --noEmit --incremental false
npm run lint
npm run test:design-system
npm run test:recruitment
npm run test:v15-regression
npm run test:phase11
```

The Phase 11 script is an offline source/contract test. It does not claim to replace real database, provider, browser, cross-tenant or end-to-end tests.

## Current preview target
- Repository: `deepak-jhajhria/hsja-project`
- Branch: `ui-complete-update`
- Preview commit under review: `7f2f02e2d06d2ed8ce5787899a4cf7ca87666c78`
- Preview deployment: `https://hsja-project-5vt6rbn25-deepak-jhajhrias-projects.vercel.app`
- Vercel state at initial QA: `READY`
- Vercel project deployment protection has SSO enabled for non-custom domains. Keep protection enabled; use an authorised browser session for visual review rather than weakening access controls.

The CI test additions create a newer branch commit. A new exact-commit preview should be used after that commit's workflow and deployment complete.

## Manual browser QA — release gate
Mark each item only after testing against the exact candidate preview build with an authorised test account and isolated test data.

### Responsive viewport matrix
- [ ] 320 × 800
- [ ] 375 × 812
- [ ] 430 × 932
- [ ] 768 × 1024
- [ ] 1024 × 768
- [ ] 1280 × 800
- [ ] 1366 × 768
- [ ] 1440 × 900
- [ ] 1920 × 1080

### Public website
- [ ] Homepage, About, Mission, Objectives, Courses, Admission, Events, News, Gallery, Contact, Transparency and Hindi routes load.
- [ ] Header menu, mobile navigation, portal links, footer links and skip navigation work by keyboard and pointer.
- [ ] Forms validate required fields, consent, invalid email/phone, oversized input and server errors.
- [ ] Published content appears; drafts and archived content remain private.
- [ ] Images load with useful alt text; no broken links, horizontal overflow or layout shifts.
- [ ] Canonical URLs, metadata, sitemap, robots and no-index preview policy are correct.

### Authentication and role isolation
- [ ] Sign-in, sign-out, session resume, password recovery and account switching.
- [ ] Inactive, unlinked and unauthorised accounts are denied.
- [ ] Super Admin, Central Admin, Branch Admin, Teacher, Staff and Student each reach only their permitted routes.
- [ ] Cross-organisation and cross-branch records are inaccessible by direct URL and API.
- [ ] Delegated action grants are honoured in both page navigation and API requests.

### Core workflows
- [ ] Admission creation, batch capacity, inactive course/branch and duplicate submission handling.
- [ ] Attendance create/update, duplicate rows, invalid dates and assigned-batch restrictions.
- [ ] Payment requests, completion, duplicate settlement, overpayment, refunds and reconciliation.
- [ ] Student profile, notifications, assignments, quizzes, exams, timetable and own-document access.
- [ ] Staff enquiries/tasks and Teacher attendance/learning workflows.
- [ ] Audit events and ownership checks for protected downloads.

### CMS and organisation operations
- [ ] News and custom pages: create draft, edit, publish, unpublish, archive, restore and slug collision handling.
- [ ] Media: file type/size validation, alt text, draft/public/archive state and public URL behavior.
- [ ] Homepage layout reorder/hide/show, publish and reset.
- [ ] Editorial draft, preview, publish, discard and restore.
- [ ] Header/footer allow-list validation and approved logo selection.
- [ ] Branch/batch workspace scope and homepage section target handling.

### Accessibility and reliability
- [ ] Keyboard-only operation, visible focus, logical focus order and dialog focus return.
- [ ] Form labels, error announcements, heading hierarchy, accessible names and meaningful alt text.
- [ ] Contrast, reduced motion, zoom to 200%, long content and empty/error/loading states.
- [ ] Browser console has no uncaught errors; network has no unexpected 4xx/5xx responses.
- [ ] Verify API cache headers, security headers and rate-limit feedback.

## Data and deployment safety
- Use dedicated test users and isolated staging/test records. Never use actual student documents, personal data, live fee collection, production refunds, real recruitment submissions, real outbound email/SMS/WhatsApp or real payment-provider operations during QA.
- Do not weaken Vercel SSO/Deployment Protection to make automation pass.
- Do not run migrations, alter Neon production data, merge the release PR, promote a deployment or deploy to production as part of this phase.
- Browser interaction and role-based E2E testing remain a manual release gate until performed with approved test accounts.

# HSJA Role-Based Portal QA — Phase 16

## Objective

Verify the five portal entry points and their unauthenticated access boundaries in a real Chromium browser. Keep role routing, form semantics, responsive layout and navigation access rules from regressing while avoiding real account sign-in or writes to application data.

## Implemented

- `tests/e2e/phase16-portals.spec.ts`: browser tests for Admin, Branch Admin, Teacher, Staff and Student login pages.
- The browser suite checks each role's own login route, role heading, required email/password fields, password visibility toggle, forgot-password link and the active portal link.
- Each login page is checked at 320, 375, 768, 1024 and 1440px for document-level horizontal overflow.
- Each unauthenticated dashboard route is checked to redirect to its matching role login page.
- The unauthorized page's homepage and login-selection links are verified.
- `scripts/hsja-phase16-portal-qa-smoke.mjs` checks the server-side role guards, portal route map, isolated role navigation, admin permission-filtered navigation and branch/batch data scoping.
- `npm run test:phase16` runs the source-level role QA plus the dedicated Phase 16 portal browser suite. The Phase 1 and Phase 15 public-site browser suites remain available through `npm run test:phase15`; run them against a Development environment with the website database configured, because their dynamic public pages require live database-backed content.

## Run locally

```bash
git pull origin ui-complete-update
npm ci
npx prisma generate
npm run build
npx playwright install chromium
npm run test:phase16
```

Use the existing private `.env` and a Development database only. Do not paste credentials or connection strings into chat or commit them.

## Automated coverage

| Role | Login page | Protected route | Access boundary |
|---|---|---|---|
| Admin | `/auth/admin` | `/admin` | Super Admin / Central Admin guard |
| Branch Admin | `/auth/branch` | `/branch` | Active Branch Admin membership |
| Teacher | `/auth/teacher` | `/teacher` | Active Teacher membership |
| Staff | `/auth/staff` | `/staff` | Active Staff membership |
| Student | `/auth/student` | `/student` | Active student profile and membership |

## Manual release gates — authenticated workflows

Automated tests intentionally do not sign in as real people or create/update/delete operational records. Before marking the entire phase release-ready, use dedicated Development accounts to verify:

- [ ] Admin: dashboard summaries, authorised module search, sidebar/mobile navigation and role/grant-restricted links.
- [ ] Branch Admin: assigned-centre scope, admissions, student registration, batches, operations and timetable.
- [ ] Teacher: assigned batches only, learning submissions, curriculum, quizzes/results, assessments and timetable.
- [ ] Staff: assigned enquiries, task updates and organisation notices.
- [ ] Student: profile, courses, attendance, assignments, fees, timetable, notifications and credentials.
- [ ] Wrong-role account is denied access to another portal; switching accounts clears the previous session.
- [ ] Verify no cross-branch or cross-organisation data is visible.
- [ ] Repeat key workflows at 320px, 375px, 768px and 1440px, plus keyboard-only navigation.

Record the role, route, test account type (never its password), viewport, expected result and observed result for each manual check.

## Scope and safety

- No authentication policy, database schema, role permission, API contract, payment integration, provider setting or production deployment is changed.
- Browser automation tests unauthenticated redirects and public login UI only; no real login attempt is made.
- Source-level checks do not replace authenticated browser testing or security review.

# HSJA UI Update — Phase 3: Admin Portal

## Scope
Refresh the Super Admin and Central Admin workspace presentation while retaining existing authorization, route, data, and API contracts.

## Changes
- Added a reusable AdminSectionHeading component for dashboard sections and contextual links.
- Refreshed the admin dashboard introduction, metrics, operational pulse, quick actions, module shortcuts, charts, and recent activity tables.
- Improved the admin navigation hierarchy, workspace assurance treatment, skip-to-content accessibility, search header, and public website shortcut.
- Added responsive dashboard layouts, consistent table frames, mobile search behavior, reduced-motion handling, and loading/error presentation.
- Preserved the existing permission-filtered navigation groups and organization-wide dashboard grant gate.

## Safety boundaries
- No Prisma schema or database migration changes.
- No API route, request, or response contract changes.
- No authentication, session, role, permission, or grant logic changes.
- All changes are limited to admin UI presentation and a source-level design-system smoke test.

## Verification
Run locally on `ui-complete-update`:
```bash
npm run test:design-system
npx tsc --noEmit --incremental false
npm run lint
npm run test:recruitment
npm run test:v15-regression
npm run build
```

The design-system smoke test now checks the Admin Phase 3 UI structure. It does not replace a real browser, role-specific, mobile, database, or provider integration test.

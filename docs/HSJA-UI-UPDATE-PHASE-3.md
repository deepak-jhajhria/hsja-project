# HSJA UI Update — Phase 3: Admin Portal

## Scope
Refresh the Super Admin and Central Admin workspace presentation while retaining existing authorization, route, data, and API contracts. Prefer Tailwind CSS utilities and existing component libraries over adding page-specific rules to the global stylesheet.

## Changes
- Added a reusable AdminSectionHeading component for dashboard sections and contextual links.
- Refreshed the admin dashboard introduction, metrics, operational pulse, quick actions, module shortcuts, charts, centre overview, and recent activity tables.
- Improved the admin navigation hierarchy, workspace assurance treatment, skip-to-content accessibility, search header, and public website shortcut.
- Replaced Phase 3 component-specific CSS with Tailwind utility classes, including responsive layouts, hover states, transitions, skeleton animation, and reduced-motion variants.
- Kept shared portal tokens, legacy portal compatibility rules, and genuinely global styles in `app/globals.css`.
- Reduced `app/globals.css` from 64,852 to 48,385 characters (16,467 fewer; approximately 25.4%) by removing the Phase 3-only CSS block.
- Reused installed Tailwind CSS 4, `tw-animate-css`, Motion, shadcn/ui, and Lucide React; no new dependency was added.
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

The Vercel preview build validates Next.js compilation and TypeScript. The design-system smoke test checks the Tailwind-first Admin Phase 3 structure. Browser/device QA and the listed local regression tests remain required before merge.

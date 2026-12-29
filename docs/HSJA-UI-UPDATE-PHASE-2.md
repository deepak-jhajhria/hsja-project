# HSJA UI Update — Phase 2

## Scope
This phase builds on the merged Design System V2 rollout and continues the reusable UI work on the `ui-complete-update` branch.

## Changes
- Shared input, select, table, dialog, dropdown, sheet, and skeleton primitives now use consistent spacing, typography, radii, borders, and focus treatments.
- Shared empty states, date picker, file uploader, and rich-text editor use the same polished surface language.
- Branch, Teacher, and Staff landing dashboards now use the shared PageHeader, StatCard, Card, StatusBadge, and EmptyState components.
- Role-based data queries, branch scope filters, route targets, and authorization checks are preserved.
- The PageHeader CSS hook now correctly targets the header element itself.
- Mobile dialog sizing and popover surfaces are improved for small screens.

## Safety boundaries
- No database schema or data migration changes.
- No API route or payload changes.
- No authentication, session, authorization, or permission changes.
- No production branch writes are part of this phase.

## Verification
Run:
```bash
npm run test:design-system
npx tsc --noEmit --incremental false
npm run lint
npm run test:recruitment
npm run test:v15-regression
npm run build
```

The source-level smoke test has been expanded to cover the shared primitives and role dashboards. Full TypeScript, lint, production-build, and real-browser/device QA must be run from the local project before merging.

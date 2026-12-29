# HSJA Design System V2 — Complete UI rollout

This release applies one reusable visual system across the existing HSJA application routes. The rollout is implemented primarily through shared workspace shells, shared UI primitives, and scoped global design tokens so the 137 route pages receive a consistent UI update together without rewriting their data-access or business logic independently.

## Included

- Shared visual tokens for workspace colours, surfaces, borders, radii, shadows, and spacing.
- Unified Admin, Branch, Teacher, Staff, and Student workspace typography, cards, forms, buttons, tables, and dialogs.
- Consistent blue/slate workspace theme aligned with the updated Admin Dashboard.
- Student navigation redesigned as a responsive mobile drawer with active route state and logout action preserved.
- Branch, Teacher, and Staff topbar titles reflect the active navigation item.
- Public website keeps the HSJA forest-and-gold brand while receiving the shared card, form, table, and focus refinements.
- Shared Base UI button and card primitives use consistent rounded, readable defaults.
- Phase 8 standardises payment, refund, finance journal, teacher assignment, and central role workflows on reusable shared form controls.
- Phase 9 standardises Branch, Staff, Teacher, and Student verification workflows on shared dynamic form controls and responsive feedback patterns.
- Phase 10 standardises public website and CMS page, news, media, editorial, workspace and navigation workflows on shared responsive controls.
- Phase 11 adds offline release/security smoke checks and documents the cross-portal browser QA release gate.
- Phase 12 adds skip navigation, Escape-key/focus restoration for mobile menus, Hindi language semantics and automated accessibility regression checks.
- Phase 13 expands Hindi public information coverage from 10 to 20 pages and keeps editorial CMS keys, language switching and SEO alternates aligned with the shared page registry.
- Phase 14 adds a ten-viewport responsive QA matrix, fixes Hindi navigation route continuity, and standardises 44px mobile navigation/dialog touch targets across shared portal primitives.
- Shared PageHeader, StatCard, DataTable, status, calendar, uploader, editor, cropper, command-menu, and sortable-list primitives remain reusable.
- Responsive layout rules cover desktop, tablet, and mobile, with reduced-motion support and visible keyboard focus.

## Safety boundaries

- No database schema or data migration changes.
- No API route contracts or request/response shapes changed.
- No authentication provider, session, role, permission, or access-check logic changed.
- Existing route-level business logic and server-side authorization remain in place.
- UI changes are centralised so later refinements can be made once and applied across the workspaces.

## Verification scope

The CSS and component changes are source-level UI changes. Run the project's TypeScript check, ESLint, recruitment smoke tests, V15 regression suite, and production build before deployment. Browser-based checks are still required for real-device visual QA, especially responsive tables, forms, dialogs, calendars, and long pages.

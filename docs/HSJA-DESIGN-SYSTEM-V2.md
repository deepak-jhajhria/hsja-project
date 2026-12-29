# HSJA Design System v2 — Phase 1

This update establishes a shared visual layer and consistent workspace shells without changing database schemas, API contracts, authentication providers, or business rules.

## Included in this phase

- Shared portal shell for Branch Admin, Teacher, and Staff workspaces.
- Responsive portal navigation with mobile drawer, role-specific navigation, and existing logout action.
- Student portal navigation and content styling aligned with the shared workspace design.
- Admin workspace visual refresh: sidebar, header, spacing, forms, cards, and tables.
- Public website shell and shared card/form/table visual refinements.
- Shared `PageHeader` and `StatCard` primitives adopted by the Admin and Student dashboards.
- Existing `DataTable`, `CalendarView`, file upload, editor, cropper, command menu, and sortable-list primitives remain available for subsequent page-by-page adoption.

## Design principles

1. Reuse shared shells and design tokens instead of duplicating layout CSS.
2. Prefer existing shadcn/Base UI primitives and the installed open-source libraries.
3. Keep server-side access checks in the existing route layouts.
4. Keep data access and page-specific business logic in the existing server components.
5. Make visual changes mobile-first and preserve keyboard focus visibility.

## Verification

- TypeScript/TSX syntax transpilation passed for all changed TSX files.
- Recruitment offline smoke tests passed (249 + 66 assertions).
- Regression suite passed (17 scripts, including the existing offline route/contract checks).
- Full `next build`, full project typecheck, and browser-based visual QA were not run in this packaging environment because `npm ci` did not complete before the environment timeout. Run the project's normal local checks before deploying.

## Next phase

Adopt shared `PageHeader`, `StatCard`, `DataTable`, form fields, file upload, calendar, and document components in the remaining individual pages. This first phase changes the shared shells and common visual layer; it does not claim that all 138 page files have been individually rewritten.

# HSJA UI Update — Phase 7: Admin data tables & management

## Scope
- Retain the existing Phase 7 student registration and profile form work: shared Base UI Dialog, Input, SelectField, Button, FormField and Alert primitives; typed field definitions; long-form dialog scrolling; and unchanged student create/update contracts.
- Strengthen the shared TanStack-powered DataTable as the standard for Admin data-management screens.
- Provide a consistent toolbar slot for search, filters and page actions.
- Add responsive mobile-card rendering while retaining a keyboard-focusable, horizontally scrollable desktop table.
- Add configurable page sizes, first/previous/next/last navigation, visible record ranges and accessible live result counts.
- Migrate the Admin Students and Admissions lists to the shared table with status filtering, compact mobile cards and existing edit actions, without changing data shapes, API routes or organization boundaries.
- Keep the separate student admission-history section responsive.

## Implementation notes
- Use `components/shared/data-table.tsx` for reusable client-side table behavior.
- Use `components/shared/table-toolbar.tsx` for consistent search, filter and action placement.
- Provide `mobileCard` when a record needs a compact mobile presentation; keep the table itself available at the `sm` breakpoint and above.
- Keep server-side authorization and organization-scoped queries in the page component. Pass only serializable row data into client table components.
- Avoid changing API payloads, database schemas, permissions or business rules as part of visual table work.

## Verification
Run `npm run test:phase7` for Phase 7 source inventory, including the existing student form requirements and the responsive student and admissions table migrations. Run `npm run verify:phase7` for Phase 1–7 inventories, design-system and legacy regressions, unit/accessibility tests, TypeScript, ESLint, production build and responsive browser tests.

Authenticated browser QA is still required for Admin-only tables and actions. Check desktop, tablet and narrow mobile layouts; search, sort, pagination, page-size changes, empty results, edit actions, focus visibility and horizontal scrolling. Do not mark Phase 7 accepted based on source smoke checks alone.

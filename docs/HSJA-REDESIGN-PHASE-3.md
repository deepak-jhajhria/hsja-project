# HSJA Redesign Phase 3 — Data Tables, Dashboard Data and Visualization

## Goals
Build reusable, responsive and testable data primitives without changing existing API contracts, database schema, payment logic, permissions or business workflows.

## Included foundation
- TanStack Query: one app-level QueryClient, standard API query hook, request cancellation and stable query-key factories.
- TanStack Table: retain the existing sortable, searchable, paginated DataTable.
- TanStack Virtual: add an opt-in VirtualizedDataTable for large lists; do not force virtualization on short tables.
- Recharts: add one responsive AnalyticsChart supporting bar, line and area series with loading, error and empty states.
- Dashboard adoption: migrate the admin dashboard summary and monthly collection chart to shared query caching and chart primitives.
- Zustand remains available for shared client-only UI state; no server data is placed in Zustand.
- Tests cover table accessibility/filtering, virtual table behavior, chart states and query key stability.

## Safety boundaries
- No database migrations.
- No API response or request contract changes.
- No authentication, authorization, role, payment or refund behavior changes.
- Existing dashboard endpoints remain the source of truth.
- Virtualization is opt-in and intended for large datasets; existing tables are not mass-replaced in this phase.

## Phase 3 hardening and verification additions
- Verify API query success/error handling and that TanStack Query cancellation reaches the underlying fetch AbortSignal.
- Verify large datasets render a viewport-sized row window rather than mounting every row.
- Exercise all three AnalyticsChart variants (bar, line and area).
- Keep chart axes, grid, legend and tooltip surfaces tied to semantic HSJA theme tokens so light/dark and workspace palettes remain consistent.
- Keep virtualization opt-in; the regular DataTable remains the default for short lists.

## Acceptance
Run `npm run verify:phase3`. Phase 3 is complete only after the smoke tests, unit/accessibility tests, TypeScript, ESLint, production build and Playwright browser tests pass, followed by responsive visual QA of representative admin, student, staff and public screens.

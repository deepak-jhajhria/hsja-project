# HSJA Redesign Phase 6 — Core Admin Workflows

## Goals
Make Training Centre, Staff & Teacher, and Batch creation reliable, accessible and responsive while preserving the established UI library and API contracts.

## Existing foundations retained
- Base UI Dialog, Select, Input and Button primitives remain the interactive component foundation.
- FormField and Alert remain the shared label, validation and feedback primitives.
- Existing Training Centre, Staff and Batch API endpoints, methods and payload properties remain unchanged.
- Organization-role authorization and organization-scoped server queries remain unchanged.
- Existing success refresh behavior remains unchanged.

## Phase 6 improvements
- Centralize JSON form submission and API error parsing without reshaping request payloads.
- Handle network failures, malformed JSON responses and both `message` and `error` API fields with useful feedback.
- Lock each form while a request is pending to prevent duplicate submissions.
- Constrain creation dialogs to the viewport, allow long forms to scroll on mobile, and prevent closing a dialog during submission.
- Align client-side field limits with server validation limits where route contracts provide them.
- Clear stale validation feedback when the user edits a field.
- Keep missing prerequisites visible and prevent staff or batch creation when required centre/course records are absent.
- Add unit coverage for shared API submission, branch form errors, staff prerequisites and batch date validation.
- Expand Phase 6 smoke inventory and include it in pull-request CI.

## Safety boundaries
- No database schema changes or migrations.
- No authentication, authorization, role-grant or tenant-isolation changes.
- No API endpoint, HTTP method, request payload or identifier changes.
- No staff membership auto-reactivation, overwrite or privilege escalation.
- No batch capacity, date, course or centre validation weakened.

## Acceptance
Run `npm run verify:phase6`. Completion requires Phase 1–6 inventories, upload-security and database-pool regressions, design-system and recruitment regressions, unit/accessibility tests, TypeScript, ESLint, production build and Playwright browser tests. Review dialog scrolling, keyboard focus, error recovery and form submissions at mobile, tablet and desktop widths.

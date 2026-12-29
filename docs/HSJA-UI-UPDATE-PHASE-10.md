# HSJA UI Update — Phase 10: Public website and CMS

## Scope
Standardise public website navigation and the content-management workflows used to maintain website pages, news, homepage sections, media and editorial presentation.

## Changes
- Improved the public website header breakpoint so full desktop navigation appears from the standard XL desktop width while the compact mobile/tablet menu remains available below it.
- Migrated custom website page creation and editing to the shared Dialog, FormField, Input, Textarea, Button and Alert primitives.
- Migrated news creation and editing to shared controls, inline success/error feedback, clearer SEO metadata grouping and responsive layouts.
- Replaced the custom news edit overlay with the reusable accessible Dialog.
- Updated Website Pages and News Management lists to responsive content cards instead of wide-only tables.
- Migrated media upload and media visibility/alt-text controls to shared primitives while retaining multipart upload and the existing API fields.
- Migrated the website workspace editor to shared dynamic controls, responsive record cards and search.
- Preserved optional organisation-wide and batch scope values when submitting workspace records.
- Standardised homepage section ordering controls, editorial draft/publish forms, website navigation/footer settings and logo selection layout.
- Public contact and application forms already used the shared controls and were retained.

## Safety boundaries
- No database schema or migration changes.
- No API route, HTTP method, request field, response shape or upload protocol changes.
- No authentication, authorisation, organisation scope, role grant or content ownership changes.
- Draft/publish separation, reserved slug enforcement, archive behavior, media approval checkbox, media size/type/quota checks and audit logging remain in place.
- Workspace branch/batch scope and public-content restrictions remain enforced by the existing API.
- Public navigation continues to use the existing allow-listed route policy; portal and policy links remain fixed.

## Verification
Run:
- `npx prisma generate`
- `npx tsc --noEmit --incremental false`
- `npm run lint`
- `npm run test:design-system`
- `npm run test:recruitment`
- `npm run test:v15-regression`
- `npm run build`

Browser QA:
- Public navigation at 320, 375, 430, 768, 1024, 1280, 1366, 1440 and 1920 px.
- Custom page create/edit, reserved and duplicate slug errors, draft/public visibility and archive/restore.
- News create/edit, draft/publish, duplicate slug handling and article preview.
- Media upload type/size/alt-text validation, draft/public/archive visibility and image URL behavior.
- Workspace editor across all modules, organisation-wide records, branch and batch-scoped records, and home-* target selection.
- Homepage section reorder, hide/show, publish and reset.
- Editorial private draft, preview, publish, discard and restore.
- Website navigation/footer allow-list validation and logo selection.
- Keyboard-only dialog navigation, focus return, validation feedback, long content and horizontal overflow.

No production merge or deployment is implied by this phase commit.

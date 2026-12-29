# HSJA Redesign Phase 5 — Media, File Upload and Image Management

## Goals
Polish the existing shared upload and media-library foundations without introducing a second upload stack or changing established API contracts.

## Existing foundations retained
- React Dropzone powers the shared FileUploader.
- react-easy-crop powers the shared ImageCropper.
- Admin media uploads remain private drafts until explicitly reviewed and published.
- Shared upload validation checks request-size limits, exactly-one-file fields, extension/MIME agreement, sanitized names and PDF/JPEG/PNG file signatures.
- The media API retains role/feature authorization, per-user rate limiting, organization-scoped quotas, transaction audit logs and published-only public delivery.

## Phase 5 improvements
- Bound single- and multi-file selection consistently, show accurate file-size limits, provide disabled-state semantics and keep rejection announcements uniquely keyed.
- Make image cropping responsive and labelled, expose a keyboard-accessible zoom range with a live numeric value, and normalize invalid aspect ratios.
- Make the admin upload lifecycle resilient to duplicate submits, malformed success responses, slow connections, cancellation and component unmounts.
- Require explicit server confirmation and an asset identifier before showing upload success.
- Include the shared upload-security regression in the Phase 5 verification script.
- Add component coverage for multi-file limits, accessible disabled states, crop controls and confirmed crop output.

## Safety boundaries
- No database schema changes or migrations.
- No authentication, role, feature-permission, tenant-isolation, quota, rate-limit or audit behavior is weakened.
- No upload API request/response contract changes; the existing success response already includes the created asset ID.
- Uploaded website images remain private drafts until an authorized admin publishes them.
- Public delivery remains restricted to published assets and supported image signatures.
- Student records, private documents and legal uploads are not moved into the public media library.

## Acceptance
Run `npm run verify:phase5`. Completion requires Phase 1–5 inventories, upload-security regression, existing design-system and recruitment regressions, unit/accessibility tests, TypeScript, ESLint, production build and Playwright browser tests. Review upload, crop and media-library interactions at mobile, tablet and desktop widths.

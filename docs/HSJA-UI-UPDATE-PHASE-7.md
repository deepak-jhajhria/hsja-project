# HSJA UI Update — Phase 7: Student management forms

## Changes
- Migrated Student registration and Student profile editing to shared Base UI Dialog, Input, SelectField, Button, FormField, and Alert primitives.
- Consolidated repeated personal/address fields into typed field definitions.
- Improved long-form dialog scrolling and mobile responsiveness.
- Preserved student create/update API routes, request fields, nullable email/phone/date handling, and router refresh behavior.

## Safety boundaries
No database, authentication, authorization, or API contract changes.

## Verification
Run TypeScript, lint, design-system, recruitment, regression, and production-build checks. Browser QA should verify long dialog scrolling, keyboard accessibility, and student form submissions.

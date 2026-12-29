# HSJA UI Update — Phase 5: Admin forms and dialogs

## Scope
Extend the shared form system to core Admin workflows while preserving existing endpoint and permission contracts.

## Changes
- Added controlled-value support to the reusable SelectField.
- Migrated admission creation to shared SelectField, Textarea, Button, and Alert components.
- Migrated staff editing to shared Base UI Dialog, Input, SelectField, Button, and Alert components.
- Standardised mobile-friendly form spacing, field labels, modal sizing, and status feedback.

## Safety boundaries
- No database schema or migration changes.
- No API endpoint, payload, role, permission, or authentication changes.
- Existing student, batch, staff, and branch identifiers remain unchanged.

## Verification
Run the design-system smoke test, TypeScript check, lint, recruitment and regression suites, and production build before merging. Browser QA should verify dialog focus/escape behavior and select form submission.

# HSJA UI Update — Phase 6: Core Admin workflows

## Changes
- Migrated Training Centre creation and Staff creation to the shared Base UI Dialog and reusable field components.
- Migrated Batch creation to the shared SelectField, Input, Button, and Alert components.
- Standardised mobile-first dialog widths, two-column form grids, form validation feedback, and disabled/loading states.
- Kept the existing endpoint URLs, payload properties, identifier values, and refresh behavior.

## Safety boundaries
No database, authentication, authorization, or API contract changes.

## Verification
Run TypeScript, lint, design-system, recruitment, regression, and production-build checks locally. Verify dialogs, keyboard focus, form submissions, and mobile layouts in a browser before merging.

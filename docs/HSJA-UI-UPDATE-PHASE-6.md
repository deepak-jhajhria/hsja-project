# HSJA UI Update — Phase 6: Core Admin workflows

## Changes
- Migrated Training Centre creation and Staff creation to the shared Base UI Dialog and reusable field components.
- Migrated Batch creation to the shared SelectField, Input, Button, and Alert components.
- Standardised mobile-first dialog widths, two-column form grids, full-width validation feedback, and disabled/loading states.
- Kept the Staff creation dialog usable on narrow screens and aligned its fields with the shared responsive grid.
- Aligned Batch creation field sizing and alert placement with the same responsive layout.
- Kept the existing endpoint URLs, payload properties, identifier values, and refresh behavior.

## Safety boundaries
No database, authentication, authorization, or API contract changes.

## Verification
Run `npm run test:phase6` for the workflow inventory, then `npm run verify:phase6` for all phase inventories, unit tests, TypeScript, lint, design-system, recruitment, regression, production-build, and responsive browser checks. Verify dialogs, keyboard focus, form submissions, and mobile layouts in a browser before merging.

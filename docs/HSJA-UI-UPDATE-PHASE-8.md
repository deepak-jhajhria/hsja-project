# HSJA UI Update — Phase 8: Finance and administrative workflows

## Changes
- Migrated Payment recording and Refund request forms to shared Base UI Card, Input, SelectField, Textarea, Alert, and Button primitives.
- Standardised finance journal, source-draft, manual-adjustment, bank CSV, review, reversal, and bank-match forms on shared FormField, Input, SelectField, Textarea, Checkbox, Alert, and Button primitives.
- Reworked Teacher–Batch assignment controls with dependent centre-aware teacher choices, responsive cards, explicit empty states, and shared action buttons.
- Reworked Central Admin role management with shared cards, badges, alerts, and buttons while retaining confirmation prompts and the existing action endpoint.
- Extended the design-system smoke audit to enforce shared controls across these workflows.
- Kept form IDs unique for repeated finance journal and statement rows.

## Safety boundaries
- No database schema or migration changes.
- No API endpoint, request payload, response contract, or business-rule changes.
- No authentication, authorization, role-grant, or permission-check changes.
- Existing finance dual-review, maker/checker separation, source record references, refund balance checks, and branch-scoped teacher filtering remain intact.

## Verification
Run:
- `npx tsc --noEmit --incremental false`
- `npm run lint`
- `npm run test:design-system`
- `npm run test:recruitment`
- `npm run test:v15-regression`
- `npm run build`

Browser QA must cover payment and refund validation, finance maker/checker flows, CSV import text entry, long journal pages, dependent teacher selection, role-grant confirmations, keyboard operation, and mobile layouts. No production merge is implied by this phase commit.

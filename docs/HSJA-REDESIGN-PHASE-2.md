# HSJA Redesign — Phase 2: Forms & Input System

## Goal
Create a reusable, accessible, responsive form-control and form-layout system that future admission, registration, recruitment, student, staff, finance and website forms can share. This phase builds on Phase 1's Base UI + shadcn foundation and existing React Hook Form, Zod and resolver dependencies.

## Scope
- Standard field controls: Input, Textarea, Select, Checkbox, Switch and RadioGroup.
- Shared form composition: FormField, FormSection, ValidationSummary and Stepper.
- Shared SearchInput for lists and lookup controls.
- Consistent accessible names, descriptions, required state, invalid state and keyboard focus.
- Responsive layouts: single column by default; two-column form sections at medium widths; no fixed-width controls.
- Lucide React as the icon standard; Base UI remains the primitive layer where already used.
- Unit tests for control semantics, validation descriptions, fieldset grouping, stepper state and search interaction.
- A source smoke test and CI checks specific to Phase 2.

## Design rules
- Reuse the existing semantic design tokens and Tailwind utilities; do not add a second CSS system.
- Prefer native form semantics for simple controls and Base UI for complex popovers/selects.
- Every control must have an accessible label; error and hint IDs must be connected using aria-describedby.
- Do not duplicate React Hook Form, Zod, date picker or upload dependencies.
- Keep form components controlled/uncontrolled compatible where the native element supports both.
- Do not alter API payloads, server actions, database schema, auth/permissions or payment logic in this phase.
- Do not mass-rewrite every existing business form until the shared patterns have passed review; migration of individual page forms belongs to the page-adoption workstream.

## Components delivered
- `components/ui/textarea.tsx`
- `components/ui/checkbox.tsx`
- `components/ui/switch.tsx`
- `components/ui/radio-group.tsx`
- Enhanced `components/shared/form-field.tsx` with control-level `aria-describedby`, `aria-invalid`, `aria-required` and native `required`.
- `FormSection`, `ValidationSummary`, `Stepper` and `SearchInput`.
- Shared barrel exports and Phase 2 tests.

## Acceptance commands
```bash
npm run test:phase2
npm test
npx tsc --noEmit
npm run lint
npm run build
npm run test:e2e
```

Phase 2 is accepted only after these checks pass in the local checkout and browser QA is reviewed. A source inventory alone is not proof of runtime behavior.

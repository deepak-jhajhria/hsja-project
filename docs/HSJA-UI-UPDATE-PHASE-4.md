# HSJA UI Update — Phase 4: Shared form primitives

## Scope
Continue the ui-complete-update rollout by centralising common form controls and adopting the installed Base UI / Tailwind design system in representative admin, portal, and public forms.

## Changes
- Added reusable Label, Textarea, Checkbox, Badge, Alert, FormField, and SelectField primitives.
- Added a components/ui barrel export for shorter and consistent imports.
- Migrated recruitment settings, public contact, teacher attendance, teacher check-in, and resume upload forms to the shared UI primitives.
- Standardised responsive field grids, accessible labels, focus states, disabled states, status messages, and mobile form spacing.
- Kept existing form payloads, endpoint URLs, validation constraints, role checks, and server-side policy unchanged.
- Reused the existing Base UI, Tailwind CSS, class-variance-authority, and Phosphor icon dependencies; no new package was added.

## Safety boundaries
- No database schema or data migration changes.
- No API route or request/response contract changes.
- No authentication, session, authorization, or recruitment policy changes.

## Verification
Run locally:
```bash
npm run test:design-system
npx tsc --noEmit --incremental false
npm run lint
npm run test:recruitment
npm run test:v15-regression
npm run build
```

The GitHub source update does not itself run the local test commands. Check the Vercel preview deployment and run the commands above before merging to main.

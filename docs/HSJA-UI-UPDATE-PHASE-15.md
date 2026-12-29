# HSJA Cross-Device Browser QA — Phase 15

## Objective

Extend Phase 14's source-level responsive checks with real Chromium rendering and keyboard interaction tests. Catch document-level horizontal overflow and navigation regressions in the public website and portal sign-in experience before release.

## Phase 15 implementation

- Added `tests/e2e/phase15-responsive.spec.ts` with five browser tests.
- Added `npm run test:phase15`, which runs the Phase 1 browser baseline together with the Phase 15 suite.
- Updated the Phase 1 foundation workflow to run the targeted Phase 15 browser QA after the production build and Chromium installation.
- The browser suite checks the ten responsive viewport presets, sign-in layout at phone/tablet widths, English mobile-menu Escape/focus behavior, Hindi translated navigation targets and the public skip link.

## Run locally

From the project root:

```bash
npm ci
npx prisma generate
npm run build
npx playwright install chromium
npm run test:phase15
```

The Playwright configuration starts the production server at `http://127.0.0.1:3000`. Keep the existing private `.env` intact and use only the Development database for local validation.

## Automated coverage

| Area | Automated check |
|---|---|
| Public homepage | No document-level horizontal overflow at 320, 360, 375, 430, 768, 1024, 1280, 1366, 1440 and 1920px |
| Portal sign-in | No document-level overflow at phone and tablet widths; email field remains visible |
| English navigation | Mobile menu opens, Escape closes it and focus returns to the trigger |
| Hindi navigation | Mobile navigation exposes translated labels and the About link remains under `/hi` |
| Keyboard access | Skip link is the first keyboard stop and moves focus to the main content target |

## Remaining manual release gates

- [ ] Repeat the viewport checks on real Android and iOS devices.
- [ ] Test Safari/WebKit and Firefox; CI currently installs Chromium only.
- [ ] Verify 200% browser zoom, screen-reader landmarks, touch interaction and reduced-motion behavior.
- [ ] Sign in with Development accounts and exercise Admin, Student, Branch, Teacher and Staff navigation and data tables.
- [ ] Capture screenshots and record route, device, OS, browser, viewport and any defect.

## Scope and safety

- These tests use the local production build and do not authenticate a user or mutate application data.
- No database schema, migration, role permission, API contract, payment integration, provider setting or production deployment is changed.
- Passing Chromium automation does not certify physical devices, other browser engines, assistive technology or production readiness. Phase 14's manual device checklist remains in force.

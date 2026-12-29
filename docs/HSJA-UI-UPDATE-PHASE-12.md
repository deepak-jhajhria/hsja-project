# HSJA Accessibility & UX QA — Phase 12

## Objective
Improve keyboard access, navigation semantics and accessible content across the public website and the Admin, Branch, Teacher, Staff and Student workspaces. Add repeatable accessibility regression checks without introducing a new test dependency or touching production data.

## Phase 12 implementation
- Public website: add a first-focusable "Skip to main content" link and a stable, focusable main-content target.
- Branch, Teacher and Staff workspaces: add skip navigation, a focusable main landmark, explicit navigation disclosure relationships and Escape-key close with focus restoration.
- Student workspace: add skip navigation and a focusable main landmark; Escape closes mobile navigation and restores focus after the state update.
- Public website navigation: expose persistent `aria-controls` targets for mobile navigation and portal disclosure; Escape closes open navigation and returns focus to its controlling button.
- Keep the existing Admin skip-navigation implementation.
- Verify English document language, Hindi content language declarations and the language-switch link's `lang`/`hreflang` values.
- Audit public website `Image` and `img` JSX elements for explicit alt attributes using the TypeScript AST.
- Verify global visible focus styling, reduced-motion support, sign-in form semantics and selected brand text contrast ratios.

## CI and local verification
New files/commands:
- `scripts/hsja-phase12-accessibility-smoke.mjs`
- `npm run test:phase12`
- New `Phase 12 accessibility smoke tests` step in `.github/workflows/ui-quality.yml`

Successful GitHub Actions run for the tested Phase 12 commit:
[Run 52486837393](https://github.com/deepak-jhajhria/hsja-project/actions/runs/52486837393)

Results:
- TypeScript: PASS
- ESLint: PASS
- Design system tests: PASS
- Recruitment tests: PASS
- V15 regression tests: PASS
- Phase 11 release QA: PASS — 91 assertions across 137 routes
- Phase 12 accessibility: PASS — 32 assertions across 11 public-site images

The selected contrast checks meet WCAG AA's 4.5:1 threshold:
- Muted body text on the public background: approximately 4.66:1
- Header secondary text on white: approximately 6.30:1
- Footer accent text on the primary background: approximately 7.89:1

## Remaining manual accessibility and browser gate
Automated source checks are not a substitute for assistive-technology or rendered-browser testing. Verify with an authorised browser session and dedicated non-production accounts:
- [ ] Keyboard-only traversal of the public website and all portal shells.
- [ ] Skip links become visible on focus and move focus to the main content.
- [ ] Escape closes each open mobile/disclosure navigation and restores focus correctly.
- [ ] NVDA/Firefox and VoiceOver/Safari screen-reader review of landmarks, headings, forms, errors and dialogs.
- [ ] Hindi pages are announced in Hindi; English links are announced in English.
- [ ] 200% zoom, 320px viewport, text enlargement, reduced motion and forced-colour/high-contrast mode.
- [ ] Test at 320, 375, 430, 768, 1024, 1280, 1366, 1440 and 1920 CSS-pixel viewport widths.
- [ ] Verify real focus order, no keyboard traps, touch target sizes and mobile menu overlap in a rendered browser.

## Deployment and data safety
- This phase changed source files and CI only. No deployment was promoted, no migration was run and no production database or live transaction was changed.
- The Phase 11 record documents the Vercel daily deployment API quota restriction. The available preview is an earlier commit, so it must not be used as evidence of the latest Phase 12 UI.
- Keep Vercel SSO/Deployment Protection enabled. Resume visual testing against an exact-commit preview when deployment quota is available, using authorised test accounts and isolated data.

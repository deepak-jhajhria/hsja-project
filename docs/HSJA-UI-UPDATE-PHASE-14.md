# HSJA Responsive Design & Device QA — Phase 14

## Objective
Harden the shared responsive experience across the public website, Hindi information pages, Admin workspace, Student portal, and Branch, Teacher and Staff portals. Keep navigation usable at narrow widths, prevent common content primitives from forcing page-level horizontal overflow, and provide a repeatable viewport matrix for manual device QA.

## Phase 14 implementation
- Added `responsiveViewports` in `src/config/responsive.config.ts` with ten named viewport presets.
- Added `scripts/hsja-phase14-responsive-smoke.mjs` and `npm run test:phase14`.
- Added the Phase 14 check to `.github/workflows/ui-quality.yml`.
- Corrected the Hindi public navigation route mapping: primary links now remain on their matching `/hi` routes instead of switching back to English pages. Unknown routes are not given fabricated Hindi URLs.
- Increased Admin, workspace and Student mobile navigation controls to 44px touch targets.
- Increased dialog and sheet close controls to a 44px minimum target.
- The responsive regression test checks route inventory, viewport presets, mobile breakpoints, role-specific shells, navigation disclosure/focus behavior, bounded dialogs and sheets, table-local horizontal scrolling, reduced motion, and Hindi route continuity.

## Viewport matrix

| Preset | Width × height | Primary focus |
|---|---:|---|
| Compact phone | 320 × 568 | No clipped navigation, readable forms, bounded dialogs |
| Android phone | 360 × 800 | Drawer width, form fields, button wrapping |
| Phone | 375 × 812 | Header, cards, tables, mobile menus |
| Large phone | 430 × 932 | Card grids and responsive content density |
| Tablet portrait | 768 × 1024 | Breakpoint transitions and portal navigation |
| Tablet landscape | 1024 × 768 | Workspace sidebars and wide content |
| Small desktop | 1280 × 800 | Public desktop navigation and portal shells |
| Laptop | 1366 × 768 | Dense dashboard layouts and short viewport height |
| Desktop | 1440 × 900 | Tables, reports and dialogs |
| Wide desktop | 1920 × 1080 | Max-width containers and readable line lengths |

## Manual real-device acceptance checklist
The following checks are release gates. They are not claimed as completed by source-level CI.

### Public website and Hindi
- [ ] Test Home, About, Courses, Admission, Events, News, Gallery, FAQ, Our Work, Join, Donate and Contact on compact phone and tablet.
- [ ] Open and close the mobile navigation using touch, keyboard and Escape; verify focus returns to the menu trigger.
- [ ] Confirm each primary Hindi navigation link remains under `/hi` and opens its corresponding Hindi page.
- [ ] Verify language switching in both directions on all 20 Hindi pages.
- [ ] Check footer columns, long Hindi headings, text wrapping and image cropping.

### Admin workspace
- [ ] Test dashboard, search, mobile menu, grouped navigation, profile menu and logout at 320px, 375px, 768px and 1024px.
- [ ] Inspect tables, filters, date pickers, forms, validation messages and dialogs for clipped controls or page-level horizontal scrolling.
- [ ] Confirm wide tables scroll inside their own containers.

### Branch, Teacher and Staff portals
- [ ] Test drawer open/close, backdrop, Escape and focus restoration.
- [ ] Inspect attendance, timetable, learning, assessments, enquiries and task forms.
- [ ] Check portrait and landscape tablet layouts and short-height screens.

### Student portal
- [ ] Test mobile sidebar trigger, close button, backdrop, Escape and focus restoration.
- [ ] Inspect courses, fees, payment information, attendance, timetable, assignments, quizzes and certificates.
- [ ] Confirm the page does not horizontally scroll when a table or long identifier is present.

### Browser and device matrix
- [ ] Run at least one current Chromium-based browser and one WebKit/Safari browser.
- [ ] Check 200% zoom, keyboard-only operation, reduced-motion preference and screen-reader landmarks.
- [ ] Test a real iOS device and a real Android device before production release.
- [ ] Record device, OS, browser, viewport, route, issue and screenshot for every defect.

## CI verification scope
The Phase 14 test is an offline source/layout contract test. It does not launch a browser, authenticate a real account, render a page, emulate a physical device, or prove the absence of visual overflow. Passing CI means the responsive foundations and route contracts are present; it is not a substitute for the manual acceptance checklist above.

## Data and deployment safety
- No Prisma schema, migration, production record, API contract, role permission or payment workflow was changed.
- No production deployment, DNS setting, indexing flag or hosting configuration was changed.
- Preview deployment availability remains subject to the existing Vercel quota and protection constraints.

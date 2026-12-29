# HSJA Admin Dashboard — Phase 13

## Objective
Make the Admin Dashboard's high-density operational tables usable on phones and tablets without removing the full comparison view available on desktop.

## Implementation
- Recent Admissions: responsive record cards below the desktop breakpoint; full table retained on desktop with a readable minimum width.
- Recent Payments: responsive record cards show student, status, amount, course, payment method and date; full desktop table retained.
- Recent Refunds: responsive record cards show refund number, student, status, amount, receipt, request date and reason; full desktop table retained.
- Centre-wise Overview: keep the existing centre summary cards on smaller screens and enforce a readable minimum width on the desktop comparison table.
- Dashboard section headings wrap cleanly when the available width is narrow.
- Added `npm run test:phase13` to protect the responsive layout contract.

## Safety
Presentation-only change. No Prisma schema, migrations, financial calculations, payment/refund logic, API contract, authentication, role policy, or production data changed.

## Verification
Run:
```bash
npm run test:phase13
npm run test:design-system
npm run lint
npm run build
```

Manual browser acceptance remains required at 320, 375, 430, 768, 1024, 1280 and 1440 CSS-pixel widths. Check card wrapping, long student/receipt names, horizontal desktop table scrolling, keyboard focus, and the empty states. This source smoke test does not replace a browser test or a full build.

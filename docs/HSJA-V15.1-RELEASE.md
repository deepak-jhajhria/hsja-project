# HSJA V15.1 — Admin UI and role-display fixes

Based on the supplied V15 archive. The blue / navy / white admin-only palette is reference-inspired; public and non-admin portals retain their original colours.

- One expandable navigation group at a time; permitted links only; selected group and nested page highlighting derived from pathname (query/hash-independent). All previous sidebar links preserved.
- Sticky responsive top bar with current group and page label, permitted module search, profile/logout and mobile menu. Search is navigation only, not a private-record search.
- Responsive KPI cards, existing collection chart restyled with real API values, activity summaries, mobile centre cards with totals and desktop table.
- NGO-only roles are identified from persisted actionGrants, not the CENTRAL_ADMIN enum alone. Role editor shows NGO Admin, an NGO-specific revoke label and link to existing delegation. Existing grant/revoke API and permission policy remain unchanged. NGO-only operators have an NGO workspace shortcut; a mixed-grant workspace shortcut is hidden when not allowed. Existing branch memberships remain independent.
- Shared form focus/disabled/native control styling and password visibility controls in login/signup/reset/student settings. No blanket replacement of every select/input or new global data search.
- No database/schema/dependency/production configuration changes. No actual account changes or emails/payments executed.

## Verification
- 281 offline navigation/role-label assertions; 42 mocked role-route assertions (mocked validation, persistence and auth).
- All 15 previous regression scripts (1,056 assertions) pass.
- 441 non-generated TS/TSX/MTS files parsed without syntax errors; CSS parsed; standalone navigation and label policy strict type check passes.
- Full npm install unavailable (offline ENOTCACHED), so lint, full semantic TypeScript/build, real role grant/revoke, responsive browser visuals and accessibility remain to verify locally. No claim of pixel-perfect match.

## Local checks
1. Back up the current development project and copy private .env into extracted release. No new migrations.
2. Run npm ci, npx prisma generate, npx prisma validate, npx prisma migrate status, npm run lint, npm run build. Expect 33 existing migrations, no new ones.
3. Run node scripts/hsja-v15-1-smoke.mjs and node scripts/hsja-v15-1-role-route-smoke.mjs; optionally node --experimental-strip-types scripts/hsja-v15-regression.mjs.
4. Use dev/test accounts: grant NGO-only to eligible staff, refresh role editor, check NGO label and exact grants, sign in as that user in another browser, confirm NGO views accessible and education/finance/admin-role pages and APIs denied. Revoke on the test account and verify independent branch access remains. Do not change real accounts just for testing.
5. At 320/375/768/1024/1440 widths, check sticky header, mobile menu, profile/logout, module search, current item after nested navigation/filter and scroll, centre card/table totals, chart sizing, keyboard focus, input validation, signup and reset. Public site colours should remain unchanged.

Local metadata/build cache and package backup files omitted. Never include .env in shared ZIP.

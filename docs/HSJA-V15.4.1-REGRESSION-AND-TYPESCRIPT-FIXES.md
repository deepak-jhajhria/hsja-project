# HSJA V15.4.1 — Regression and TypeScript fixes

This patch fixes the issues reported after running the V15.4 project on Windows.

## Changes

1. Admin application query now selects `ApplicationDocument.documentKey`, which is required by the Aadhaar-document status check in the admin application list.
2. V12 editorial smoke test now expects 27 unique editorial keys and explicitly asserts that the new `career` editorial key is present.
3. Removed unused `prisma` import from the public career page.
4. Removed unused `details` local from the application tracking API branch.
5. Removed unused `isPhoto` local from the application tracker upload flow.

## Validation performed for this patch

- Recruitment smoke test: 244 assertions passed.
- Full regression runner: 16 scripts passed, including 134 V12 editorial assertions.
- The tests are offline/helper/source and mocked contract tests. They do not establish real database, browser, SMS, email, WhatsApp or hosting integration.
- A fresh dependency install, full ESLint run and Next.js production build were not completed in the patching environment. Run those commands locally after `npm ci`.

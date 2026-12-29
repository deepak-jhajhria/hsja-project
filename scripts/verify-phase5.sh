#!/usr/bin/env bash
set -euo pipefail

echo "== Phase 1 foundation inventory =="
npm run test:phase1

echo "== Phase 2 forms inventory =="
npm run test:phase2

echo "== Phase 3 data and dashboard inventory =="
npm run test:phase3

echo "== Phase 4 calendar and documents inventory =="
npm run test:phase4

echo "== Phase 5 media and upload inventory =="
npm run test:phase5

echo "== Shared upload security regression =="
npm run test:phase24

echo "== Existing design-system regression =="
npm run test:design-system

echo "== Recruitment regression =="
npm run test:recruitment

echo "== Existing V15 regression =="
npm run test:v15-regression

echo "== Unit and accessibility component tests =="
npm test

echo "== TypeScript =="
npx tsc --noEmit --incremental false

echo "== ESLint =="
npm run lint

echo "== Production build =="
npm run build

echo "== Install Playwright Chromium =="
npx playwright install chromium

echo "== Responsive browser tests =="
npm run test:e2e

echo
echo "PASS: All Phase 5 verification commands completed."

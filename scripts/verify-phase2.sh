#!/usr/bin/env bash
set -euo pipefail

echo "== Install Phase 1 UI dependencies =="
npm run setup:ui

echo "== Install Phase 1 test and accessibility dependencies =="
bash scripts/install-phase1-quality-libraries.sh

echo "== Install the configured ReUI foundation component =="
bash scripts/install-reui-foundation.sh

echo "== Phase 1 foundation inventory =="
npm run test:phase1

echo "== Phase 2 forms inventory =="
npm run test:phase2

echo "== Existing design-system regression =="
npm run test:design-system

echo "== Recruitment regression =="
npm run test:recruitment

echo "== V15 regression =="
npm run test:v15-regression

echo "== Unit and accessibility tests =="
npm test

echo "== TypeScript =="
npx tsc --noEmit --incremental false

echo "== ESLint =="
npm run lint

echo "== Production build =="
npm run build

echo "== Playwright browser installation =="
npx playwright install chromium

echo "== End-to-end responsive browser tests =="
npm run test:e2e

echo
echo "PASS: All Phase 2 verification commands completed."

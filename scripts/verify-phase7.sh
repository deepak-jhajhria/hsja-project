#!/usr/bin/env bash
set -euo pipefail

for phase in 1 2 3 4 5 6 7; do
  echo "== Phase ${phase} inventory =="
  npm run "test:phase${phase}"
done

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

echo "== Responsive browser tests =="
npm run test:e2e

echo
echo "PASS: All Phase 7 verification commands completed."

#!/usr/bin/env bash
set -euo pipefail

# Phase 1 quality/testing toolchain. This updates package.json and package-lock.json.
npm install --save-dev \
  @playwright/test \
  vitest \
  @testing-library/react \
  @testing-library/jest-dom \
  @testing-library/user-event \
  jsdom \
  msw \
  axe-core \
  @axe-core/playwright \
  eslint-plugin-jsx-a11y

echo
echo "Phase 1 test dependencies installed."
echo "Next run: npx playwright install chromium"

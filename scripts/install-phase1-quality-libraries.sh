#!/usr/bin/env bash
set -euo pipefail

# Keep Vitest 3 compatible with the repository's current @types/node ^20.
# Avoid --force/--legacy-peer-deps: resolve the peer range intentionally.
npm install --save-dev --no-audit --no-fund \
  @playwright/test@^1.52.0 \
  vitest@^3.2.4 \
  @testing-library/react \
  @testing-library/jest-dom@^6.9.1 \
  @testing-library/user-event \
  jsdom \
  msw \
  axe-core \
  @axe-core/playwright \
  eslint-plugin-jsx-a11y

echo
echo "Phase 1 test dependencies installed."
echo "Next run: npx playwright install chromium"

#!/usr/bin/env bash
set -euo pipefail

# Install the remaining shared UI libraries. Existing packages are retained;
# npm updates package.json and package-lock.json together in the user's checkout.
npm install --no-audit --no-fund \
  @tanstack/react-virtual \
  @tanstack/react-query \
  zustand \
  date-fns \
  react-day-picker \
  react-dropzone \
  react-easy-crop \
  @dnd-kit/core \
  @dnd-kit/sortable \
  @dnd-kit/utilities \
  pdfjs-dist \
  pdf-lib \
  @react-pdf/renderer \
  exceljs \
  papaparse \
  @tiptap/react@3.35.3 \
  @tiptap/starter-kit@3.35.3 \
  @tiptap/extension-placeholder@3.35.3 \
  sonner \
  next-themes \
  cmdk \
  motion \
  embla-carousel-react \
  swiper

bash scripts/fix-ui-dependencies.sh

# Install the matching test, browser and accessibility toolchain as part of
# the same setup command. Phase 1 smoke checks intentionally require these.
bash scripts/install-phase1-quality-libraries.sh

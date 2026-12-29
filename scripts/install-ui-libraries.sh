#!/usr/bin/env bash
set -euo pipefail

# Install the remaining open-source UI libraries.
# Version-sensitive packages (TanStack Table and FullCalendar) are pinned
# separately in fix-ui-dependencies.sh to keep their APIs compatible.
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
  @tiptap/react \
  @tiptap/starter-kit \
  @tiptap/extension-placeholder \
  sonner \
  next-themes \
  cmdk \
  motion

bash scripts/fix-ui-dependencies.sh

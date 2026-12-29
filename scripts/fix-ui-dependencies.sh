#!/usr/bin/env bash
set -euo pipefail

# Keep these versions aligned with the APIs used by the shared components:
# - TanStack Table v8 exposes useReactTable/getCoreRowModel APIs.
# - FullCalendar v6 uses the matching @fullcalendar/* v6 plugin packages.
npm install --no-audit --no-fund --save-exact \
  @tanstack/react-table@8.21.3 \
  @fullcalendar/core@6.1.19 \
  @fullcalendar/react@6.1.19 \
  @fullcalendar/daygrid@6.1.19 \
  @fullcalendar/timegrid@6.1.19 \
  @fullcalendar/interaction@6.1.19

npm install --no-audit --no-fund --save-dev --save-exact @types/papaparse@5.3.16

npm ls @tanstack/react-table @fullcalendar/core @fullcalendar/react @fullcalendar/daygrid @fullcalendar/timegrid @fullcalendar/interaction papaparse @types/papaparse

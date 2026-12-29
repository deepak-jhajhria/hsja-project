# HSJA reusable UI stack

The project already uses Next.js 16, React 19, Tailwind CSS 4, Base UI, shadcn CLI, React Hook Form, Zod, Recharts, Lucide React and Phosphor icons. Keep those versions and use the existing Base UI-based shadcn style. Do not add Radix primitives as a second component foundation unless a specific component cannot be provided by Base UI.

## Install the additional open-source libraries

Run these commands from the project root in Git Bash:

```bash
npm run setup:ui
```

This installs the additional packages and updates both `package.json` and `package-lock.json` on your machine. If you prefer the explicit command, run:

```bash
bash scripts/install-ui-libraries.sh
```

The setup adds:

- Tables and state: TanStack Table, TanStack Virtual, TanStack Query, Zustand.
- Forms and interactions: React Day Picker, React Dropzone, React Easy Crop, dnd-kit.
- Calendar: FullCalendar community packages.
- Documents: PDF.js, pdf-lib, React PDF Renderer, ExcelJS, PapaParse.
- Content editing: Tiptap React, StarterKit and Placeholder extension.
- UX: Sonner, next-themes, cmdk and Motion.

The project already has React Hook Form, Zod, the resolver, Recharts, Tailwind, Base UI and shadcn CLI. They are deliberately not reinstalled.

## New shared building blocks

- `components/providers/app-providers.tsx`: one Query Client, theme provider and global toast host.
- `components/shared/data-table.tsx`: shared sorting, search and pagination using TanStack Table.
- `components/shared/file-uploader.tsx`: reusable drag/drop uploader.
- `components/shared/rich-text-editor.tsx`: reusable Tiptap editor.
- `components/shared/calendar-view.tsx`: reusable FullCalendar month/week/day view.
- `components/shared/page-header.tsx`, `stat-card.tsx`, `status-badge.tsx`, `empty-state.tsx`.
- `components/shared/date-picker.tsx`, `image-cropper.tsx`, `sortable-list.tsx`, `command-menu.tsx`, `fade-in.tsx`.
- `hooks/use-ui-store.ts`: shared UI state using Zustand.
- `lib/export-data.ts`: CSV and Excel exports; `lib/date-utils.ts`: shared date formatting.

## After installation

```bash
npx prisma generate
npx tsc --noEmit --incremental false
npm run lint
npm run test:recruitment
npm run test:v15-regression
npm run build
```

Do not run `npm ci` before the first `npm install` after receiving this updated source: the installer refreshes the lockfile for the newly added packages. After the lockfile has been refreshed and committed, normal clean installs can use `npm ci`.

## Important integration rule

The shared components are foundations, not a blind replacement of every page. Migrate each module incrementally, preserving its server-side authorization, API contracts, database queries, validation and workflow. Keep the current recruitment PDF generator and payment/auth flows unless a tested replacement is explicitly approved.

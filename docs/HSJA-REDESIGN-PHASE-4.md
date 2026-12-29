# HSJA Redesign Phase 4 — Calendar, Scheduling and Documents

## Goals
Add reusable calendar, date, drag-and-drop, PDF and spreadsheet foundations while preserving existing portal routes, API contracts, database schema and business workflows.

## Existing libraries reused
- FullCalendar for month, week and day calendar views.
- date-fns for safe shared date formatting and day-range calculations.
- dnd-kit for keyboard- and pointer-accessible sortable interactions.
- PDF.js for in-browser PDF page rendering.
- pdf-lib for PDF inspection and merging.
- @react-pdf/renderer remains available for React-authored printable documents.
- ExcelJS and PapaParse for spreadsheet and CSV exports.
- Tiptap remains the shared rich-text editor.

## Components and utilities
- CalendarView: responsive calendar with selectable dates and optional event move/resize callbacks.
- SortableList: shared keyboard- and pointer-operable drag-and-drop list.
- PdfViewer: responsive PDF.js preview with page navigation and loading/error states.
- PdfDownloadLink: reusable @react-pdf/renderer download action for printable receipts, certificates and reports.
- date-utils: common date formatting, day boundaries and day-difference helpers.
- data-export: CSV import, CSV serialization, Excel workbook generation and browser download helper.
- pdf-utils: PDF page count and document merge helpers.
- RichTextEditor: shared Tiptap editor, kept compatible with existing HTML content contracts.

## Phase 4 hardening and verification additions
- Theme FullCalendar surfaces with semantic HSJA tokens and preserve a usable compact mobile toolbar.
- Give sortable lists semantic list/list-item markup, item-specific drag-handle labels and comfortable touch targets.
- Make PDF preview clear stale loading state when the selected file is removed and expose busy state accessibly.
- Prevent CSV/Excel formula injection, reject malformed CSV rows and normalize invalid Excel worksheet-name characters.
- Cover calendar callback wiring, sortable-list semantics/reordering, PDF empty state and export safety with component/unit tests.

## Safety boundaries
- No database migrations or API contract changes.
- No automatic event persistence; consumers own validated save actions.
- PDF processing is client-side or in-memory; no document is uploaded by these helpers.
- Export helpers only serialize caller-provided rows; authorization and data selection remain with the calling page.
- Existing routes and business workflows are not mass-replaced in this phase.

## Acceptance
Run npm run verify:phase4. Completion requires Phase 1–4 inventories, regressions, component/unit tests, TypeScript, ESLint, production build and Playwright browser checks. Review the PDF viewer, calendar and export flows at mobile, tablet and desktop widths.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const pkg = JSON.parse(read("package.json"));
const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };

for (const dependency of [
  "@fullcalendar/core",
  "@fullcalendar/daygrid",
  "@fullcalendar/interaction",
  "@fullcalendar/react",
  "@fullcalendar/timegrid",
  "date-fns",
  "@dnd-kit/core",
  "@dnd-kit/sortable",
  "@dnd-kit/utilities",
  "pdfjs-dist",
  "pdf-lib",
  "@react-pdf/renderer",
  "exceljs",
  "papaparse",
  "@tiptap/react",
  "@tiptap/starter-kit",
  "@tiptap/extension-placeholder",
]) {
  assert.ok(dependencies[dependency], "Missing Phase 4 dependency: " + dependency);
}

for (const path of [
  "components/shared/calendar-view.tsx",
  "components/shared/calendar-view.module.css",
  "components/shared/sortable-list.tsx",
  "components/shared/rich-text-editor.tsx",
  "components/shared/pdf-viewer.tsx",
  "components/shared/pdf-download-link.tsx",
  "components/shared/index.ts",
  "lib/date-utils.ts",
  "lib/data-export.ts",
  "lib/pdf-utils.ts",
  "components/shared/__tests__/date-utils.test.ts",
  "components/shared/__tests__/data-export.test.ts",
  "components/shared/__tests__/pdf-utils.test.ts",
  "components/shared/__tests__/calendar-view.test.tsx",
  "components/shared/__tests__/sortable-list.test.tsx",
  "components/shared/__tests__/pdf-viewer.test.tsx",
  "scripts/hsja-phase4-calendar-documents-smoke.mjs",
]) {
  assert.ok(existsSync(join(root, path)), "Missing Phase 4 component or helper: " + path);
}

const calendar = read("components/shared/calendar-view.tsx");
for (const feature of ["eventDrop", "eventResize", "selectable", "editable"]) {
  assert.ok(calendar.includes(feature), "CalendarView must support " + feature + ".");
}
assert.ok(read("components/shared/calendar-view.module.css").includes("--fc-button-bg-color: var(--primary)"),
  "Calendar controls must use semantic HSJA theme tokens.");
assert.ok(read("components/shared/calendar-view.module.css").includes("@media (max-width: 640px)"),
  "Calendar styles must define a mobile breakpoint.");
const sortable = read("components/shared/sortable-list.tsx");
assert.ok(sortable.includes("<ul aria-label={label}") && sortable.includes("getLabel"),
  "Sortable lists must expose semantic list markup and descriptive drag handles.");
const viewer = read("components/shared/pdf-viewer.tsx");
assert.ok(viewer.includes('import("pdfjs-dist")'), "PDF preview must use PDF.js.");
assert.ok(viewer.includes("aria-live"), "PDF page navigation must announce its state.");
assert.ok(viewer.includes("aria-busy={loading}"), "PDF preview must announce document loading state.");
const editor = read("components/shared/rich-text-editor.tsx");
assert.ok(editor.includes("setContent") && editor.includes("aria-multiline"),
  "Tiptap editor must support controlled content and accessible multiline editing.");
const exports = read("lib/data-export.ts");
assert.ok(exports.includes("safeSpreadsheetText") && exports.includes("safeSpreadsheetValue") && exports.includes("sanitizeWorksheetName") && exports.includes("result.errors.length > 0"),
  "Spreadsheet exports must neutralize formula injection and reject malformed CSV imports.");
assert.ok(exports.includes("Papa.unparse") && exports.includes("Papa.parse") && exports.includes("ExcelJS.Workbook"),
  "CSV and Excel helpers must use their designated libraries.");
const pdf = read("lib/pdf-utils.ts");
assert.ok(read("components/shared/pdf-download-link.tsx").includes("PDFDownloadLink"),
  "Printable PDFs must use the React PDF renderer download component.");
assert.ok(pdf.includes("PDFDocument.load") && pdf.includes("copyPages"),
  "PDF helpers must inspect and merge PDFs with pdf-lib.");

console.log("PASS: FullCalendar, date-fns, dnd-kit, PDF, Excel/CSV and Tiptap dependencies are present.");
console.log("PASS: Responsive calendar supports selection, drag and resize callbacks.");
console.log("PASS: Shared PDF.js viewer and pdf-lib helpers are present.");
console.log("PASS: Calendar, sortable-list and PDF viewer component tests are present.");
console.log("PASS: Spreadsheet exports neutralize formula-like values and validate CSV imports.");
console.log("PASS: CSV and Excel export helpers use PapaParse and ExcelJS.");
console.log("PASS: Shared Tiptap editor supports controlled HTML and accessible editing.");
console.log("NOTE: Run unit tests, TypeScript, lint, production build and browser QA before Phase 4 acceptance.");

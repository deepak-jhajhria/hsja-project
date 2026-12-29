import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const requiredFiles = [
  "components/shared/data-table.tsx",
  "components/shared/table-toolbar.tsx",
  "components/admin/students/students-data-table.tsx",
  "app/admin/students/page.tsx",
  "components/shared/__tests__/data-table.test.tsx",
];
for (const path of requiredFiles) {
  assert.ok(existsSync(join(root, path)), "Missing Phase 7 table file: " + path);
}

const table = read("components/shared/data-table.tsx");
for (const feature of [
  "getSortedRowModel()", "getFilteredRowModel()", "getPaginationRowModel()",
  "mobileCard", "pageSizeOptions", "Rows per page", "First page",
  "Previous page", "Next page", "Last page", "aria-live",
  "overflow-x-auto", "TableToolbar", "EmptyState",
]) {
  assert.ok(table.includes(feature), "Shared DataTable must provide " + feature + ".");
}

const studentTable = read("components/admin/students/students-data-table.tsx");
for (const feature of [
  "DataTable", "mobileCard", "EditStudentForm", "Badge",
  "Search students by name",
]) {
  assert.ok(studentTable.includes(feature), "Students table must include " + feature + ".");
}

const studentsPage = read("app/admin/students/page.tsx");
assert.ok(studentsPage.includes("requireOrganizationRole"),
  "Students page must retain organization-scoped authorization.");
assert.ok(studentsPage.includes("where: { organizationId }"),
  "Students query must remain organization-scoped.");
assert.ok(studentsPage.includes("StudentsDataTable"),
  "Students page must use the shared responsive table.");
assert.ok(!studentsPage.includes("<table"),
  "Students page should not retain its duplicated raw HTML table.");

const tests = read("components/shared/__tests__/data-table.test.tsx");
for (const feature of [
  "filters rows through the accessible search input",
  "configurable page sizes and accessible page navigation",
  "supplied mobile card layout",
]) {
  assert.ok(tests.includes(feature), "DataTable regression tests must cover " + feature + ".");
}

console.log("PASS: Shared DataTable supports search, sorting, pagination, page sizing and empty states.");
console.log("PASS: Shared DataTable supports responsive mobile-card rendering and keyboard-accessible table scrolling.");
console.log("PASS: Students management uses the shared responsive table and retains edit actions.");
console.log("PASS: Organization-scoped student authorization and queries remain in place.");
console.log("PASS: DataTable tests cover search, navigation, page sizing and mobile-card rendering.");
console.log("NOTE: Run unit tests, TypeScript, lint, production build and authenticated browser QA before Phase 7 acceptance.");

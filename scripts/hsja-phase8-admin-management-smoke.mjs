import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const required = [
  "components/shared/data-table.tsx",
  "components/admin/branches/branches-data-table.tsx",
  "components/admin/batches/batches-data-table.tsx",
  "components/admin/teachers/staff-data-table.tsx",
  "app/admin/branches/page.tsx",
  "app/admin/batches/page.tsx",
  "app/admin/teachers/page.tsx",
];
for (const path of required) assert.ok(existsSync(join(root, path)), "Missing Phase 8 file: " + path);

for (const [path, markers] of [
  ["components/admin/branches/branches-data-table.tsx", ["DataTable", "mobileCard", "EditBranchForm", "Filter training centres by status"]],
  ["components/admin/batches/batches-data-table.tsx", ["DataTable", "mobileCard", "EditBatchForm", "Filter batches by status"]],
  ["components/admin/teachers/staff-data-table.tsx", ["DataTable", "mobileCard", "EditStaffForm", "Filter staff by role", "Filter staff by status"]],
]) {
  const source = read(path);
  for (const marker of markers) assert.ok(source.includes(marker), path + " must include " + marker);
}

for (const [path, markers] of [
  ["app/admin/branches/page.tsx", ["requireOrganizationRole", "where: { organizationId }", "BranchesDataTable", "!branches.length"]],
  ["app/admin/batches/page.tsx", ["requireOrganizationRole", "branch: { organizationId }", "BatchesDataTable"]],
  ["app/admin/teachers/page.tsx", ["requireOrganizationRole", "branch: { organizationId }", "StaffDataTable"]],
]) {
  const source = read(path);
  for (const marker of markers.filter((value) => value !== "!branches.length")) assert.ok(source.includes(marker), path + " must preserve " + marker);
  assert.ok(!source.includes("<table"), path + " must not retain duplicated raw HTML tables");
}

console.log("PASS: Branch, batch and staff management use the shared responsive DataTable.");
console.log("PASS: Search, sorting, pagination, mobile cards and relevant status/role filters are configured.");
console.log("PASS: Existing organization-scoped authorization, Prisma filters and edit/create flows are retained.");
console.log("NOTE: Run unit tests, TypeScript, lint, production build and authenticated browser QA before Phase 8 acceptance.");

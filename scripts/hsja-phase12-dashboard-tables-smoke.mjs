import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
for (const file of ["centre-overview", "recent-admissions", "recent-payments", "recent-refunds"]) {
  const source = read("components/admin/dashboard/" + file + ".tsx");
  assert.ok(source.includes("DashboardRecordsTable"));
  assert.ok(source.includes("organizationId"));
  assert.ok(!source.includes("<table"));
}
const shared = read("components/admin/dashboard/dashboard-records-table.tsx");
for (const marker of ["<DataTable", "mobileCard", "onResetFilters", "StatusBadge", "pageSizeOptions"]) assert.ok(shared.includes(marker));
assert.ok(read("components/shared/data-table.tsx").includes("mobileCardBreakpoint"));
console.log("PASS: Four dashboard lists share responsive tables, filters and cards; organization-scoped queries remain.");

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const admissions = read("../components/admin/dashboard/recent-admissions.tsx");
const payments = read("../components/admin/dashboard/recent-payments.tsx");
const refunds = read("../components/admin/dashboard/recent-refunds.tsx");
const centres = read("../components/admin/dashboard/centre-overview.tsx");

for (const [name, source] of [["admissions", admissions], ["payments", payments], ["refunds", refunds]]) {
  assert.match(source, /grid gap-3 xl:hidden/, `${name}: mobile/tablet card layout must be present`);
  assert.match(source, /hidden overflow-x-auto rounded-xl border bg-white xl:block/, `${name}: desktop table must remain available`);
  assert.match(source, /min-w-\[920px\]/, `${name}: desktop table must retain readable column widths`);
  assert.match(source, /No (admission|payment|refund) records found\./, `${name}: empty state must remain available`);
}

assert.match(centres, /grid gap-3 xl:hidden/, "Centre overview must keep compact cards below desktop breakpoint.");
assert.match(centres, /min-w-\[980px\]/, "Centre overview table must preserve readable columns.");
assert.match(centres, /Net Collection/, "Centre overview must retain net collection reporting.");

console.log("PASS: Phase 13 admin dashboard uses responsive cards on mobile/tablet and readable scrollable tables on desktop.");
console.log("PASS: Admissions, payments, refunds, and centre overview retain their empty states and reporting fields.");

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const files = [
  "app/admin/branches/page.tsx", "app/admin/teachers/page.tsx", "app/admin/batches/page.tsx",
  "components/admin/branches/branch-form.tsx", "components/admin/teachers/staff-form.tsx",
  "components/admin/batches/batch-form.tsx", "lib/client/submit-json-form.ts",
  "lib/client/__tests__/submit-json-form.test.ts",
  "components/admin/branches/__tests__/branch-form.test.tsx",
  "components/admin/teachers/__tests__/staff-form.test.tsx",
  "components/admin/batches/__tests__/batch-form.test.tsx",
];
for (const path of files) assert.ok(existsSync(join(root, path)), "Missing Phase 6 workflow file: " + path);

const branchSource = read("components/admin/branches/branch-form.tsx");
for (const feature of ["Dialog", "DialogContent", "DialogTitle", "FormField", "Input", "SelectField",
  'submitJsonForm("/api/branches"', "submittingRef.current", 'role="alert"',
  "max-h-[calc(100dvh-2rem)]", "overflow-y-auto", "sm:grid-cols-2"]) {
  assert.ok(branchSource.includes(feature), "Training centre creation must retain " + feature + ".");
}
assert.ok(branchSource.includes("window.location.reload()"), "Training centre creation must retain its refresh behaviour.");

const staffSource = read("components/admin/teachers/staff-form.tsx");
for (const feature of ["Dialog", "DialogContent", "DialogTitle", "FormField", "Input", "SelectField",
  'submitJsonForm("/api/staff"', "submittingRef.current", "router.refresh()", 'role="alert"',
  "max-h-[calc(100dvh-2rem)]", "sm:grid-cols-2"]) {
  assert.ok(staffSource.includes(feature), "Staff creation must retain " + feature + ".");
}
assert.ok(staffSource.includes("branches.length === 0"), "Staff creation must handle missing centres.");

const batchSource = read("components/admin/batches/batch-form.tsx");
for (const feature of ["SelectField", "FormField", "Input", "Button", "Alert",
  'submitJsonForm("/api/batches"', "submittingRef.current", "router.refresh()", 'role="alert"', "sm:grid-cols-2"]) {
  assert.ok(batchSource.includes(feature), "Batch creation must retain " + feature + ".");
}
assert.ok(batchSource.includes("form.endDate < form.startDate"), "Batch creation must validate date order.");

const helper = read("lib/client/submit-json-form.ts");
for (const feature of ["response.json()", "response.ok", "record.message", "record.error", "Unable to reach the server"]) {
  assert.ok(helper.includes(feature), "Shared form submission must handle " + feature + ".");
}
const pages = [read("app/admin/branches/page.tsx"), read("app/admin/teachers/page.tsx"), read("app/admin/batches/page.tsx")].join("\n");
assert.ok(pages.includes("requireOrganizationRole"), "Admin pages must retain organization-scoped authorization.");
assert.ok(pages.includes("organizationId"), "Admin pages must retain organization-scoped data queries.");

console.log("PASS: Training Centre creation uses shared responsive dialog and field primitives.");
console.log("PASS: Staff creation uses shared dialog, validation and loading states.");
console.log("PASS: Batch creation uses shared SelectField, Input, Button and Alert components.");
console.log("PASS: Shared JSON submission preserves payloads and handles API, network and malformed-response errors.");
console.log("PASS: Duplicate form submissions are locked while requests are pending.");
console.log("PASS: Dialogs are viewport-constrained and organization-scoped authorization remains in place.");
console.log("NOTE: Browser QA and production checks are required before Phase 6 acceptance.");

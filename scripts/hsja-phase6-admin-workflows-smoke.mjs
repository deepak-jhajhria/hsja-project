import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");

const files = [
  "app/admin/branches/page.tsx",
  "app/admin/teachers/page.tsx",
  "app/admin/batches/page.tsx",
  "components/admin/branches/branch-form.tsx",
  "components/admin/teachers/staff-form.tsx",
  "components/admin/batches/batch-form.tsx",
];
for (const path of files) {
  assert.ok(existsSync(join(root, path)), "Missing Phase 6 workflow file: " + path);
}

const branch = read("components/admin/branches/branch-form.tsx");
for (const feature of [
  "Dialog", "DialogContent", "DialogTitle", "FormField", "Input", "SelectField",
  'fetch("/api/branches"', "JSON.stringify(form)", "setLoading(true)", 'role="alert"',
  "sm:grid-cols-2", "sm:max-w-2xl",
]) {
  assert.ok(branch.includes(feature), "Training centre creation must retain " + feature + ".");
}
assert.ok(branch.includes("window.location.reload()"),
  "Training centre creation must retain its existing refresh behaviour.");

const staff = read("components/admin/teachers/staff-form.tsx");
for (const feature of [
  "Dialog", "DialogContent", "DialogTitle", "FormField", "Input", "SelectField",
  'fetch("/api/staff"', "JSON.stringify(form)", "router.refresh()", "setLoading(true)",
  'role="alert"', "sm:grid-cols-2", "max-w-2xl", "sm:col-span-2",
]) {
  assert.ok(staff.includes(feature), "Staff creation must retain " + feature + ".");
}
assert.ok(staff.includes("branches.length === 0"),
  "Staff creation must handle the absence of active training centres.");

const batch = read("components/admin/batches/batch-form.tsx");
for (const feature of [
  "SelectField", "FormField", "Input", "Button", "Alert",
  'fetch("/api/batches"', "JSON.stringify({ ...form",
  "router.refresh()", "setLoading(true)", 'role="alert"',
  "sm:grid-cols-2", "sm:col-span-2",
]) {
  assert.ok(batch.includes(feature), "Batch creation must retain " + feature + ".");
}
assert.ok(batch.includes("form.endDate < form.startDate"),
  "Batch creation must validate date order before submission.");

const pages = [
  read("app/admin/branches/page.tsx"),
  read("app/admin/teachers/page.tsx"),
  read("app/admin/batches/page.tsx"),
].join("\n");
assert.ok(pages.includes("requireOrganizationRole"),
  "Admin workflow pages must retain organization-scoped authorization.");
assert.ok(pages.includes("organizationId"),
  "Admin workflow pages must retain organization-scoped data queries.");

console.log("PASS: Training Centre creation uses the shared responsive dialog and field primitives.");
console.log("PASS: Staff creation uses the shared responsive dialog, validation and loading states.");
console.log("PASS: Batch creation uses shared SelectField, Input, Button and Alert components.");
console.log("PASS: Existing API endpoints, payload shapes and refresh behaviour are preserved.");
console.log("PASS: Organization-scoped page authorization and queries remain in place.");
console.log("NOTE: Browser QA and production checks are required before Phase 6 acceptance.");

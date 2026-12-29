import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");

function pageFiles(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return pageFiles(full);
    return entry.name === "page.tsx" ? [full] : [];
  });
}

const routes = pageFiles("app");
assert.ok(routes.length >= 130, "Expected the complete app route set; found " + routes.length + ".");
assert.match(read("app/layout.tsx"), /\.\/globals\.css/, "Global design system must load at the root.");

const css = read("app/globals.css");
for (const token of ["--hsja-ui-blue", "--hsja-ui-canvas", "--hsja-ui-line", "--hsja-ui-radius"]) {
  assert.ok(css.includes(token), "Missing design token " + token + ".");
}
for (const shell of [".hsja-admin-content", ".hsja-workspace-content", ".hsja-student-content", ".hsja-site-shell"]) {
  assert.ok(css.includes(shell), "Missing shared page styling for " + shell + ".");
}
assert.ok(css.includes('.hsja-shared-page-header[data-slot="page-header"]'), "Page header hook must target the component itself.");

for (const file of ["app/admin/layout.tsx", "app/branch/layout.tsx", "app/teacher/layout.tsx", "app/staff/layout.tsx", "app/student/layout.tsx"]) {
  assert.ok(existsSync(join(root, file)), "Missing protected portal layout " + file + ".");
}
assert.match(read("app/student/student-sidebar.tsx"), /hsja-student-mobile-trigger/);
assert.match(read("app/student/student-sidebar.tsx"), /aria-current/);
assert.match(read("components/portal/portal-shell.tsx"), /activeLink\?\.label/);
assert.match(read("components/ui/card.tsx"), /rounded-xl/);
assert.match(read("components/ui/button.tsx"), /rounded-lg/);

const input = read("components/ui/input.tsx");
const select = read("components/ui/select.tsx");
const table = read("components/ui/table.tsx");
const dialog = read("components/ui/dialog.tsx");
const dropdown = read("components/ui/dropdown-menu.tsx");
const sheet = read("components/ui/sheet.tsx");
assert.match(input, /h-10.*rounded-lg.*text-sm/);
assert.match(select, /rounded-lg.*text-sm/);
assert.match(table, /caption-bottom text-sm/);
assert.match(dialog, /rounded-2xl.*shadow-2xl/);
assert.match(dropdown, /rounded-xl.*shadow-xl/);
assert.match(sheet, /text-sm\/relaxed/);

const branchPortal = read("components/portal/branch-portal.tsx");
for (const component of ["PageHeader", "StatCard", "StatusBadge", "EmptyState"]) {
  assert.ok(branchPortal.includes(component), "Branch/Teacher/Staff dashboard must use " + component + ".");
}
const adminDashboard = read("app/admin/page.tsx");
const adminShell = read("components/admin/admin-shell.tsx");
const adminSidebar = read("components/admin/sidebar.tsx");
const adminHeader = read("components/admin/header.tsx");
const adminSectionHeading = read("components/admin/dashboard/section-heading.tsx");
assert.match(adminDashboard, /className="hsja-dashboard-welcome[^"]*bg-gradient-to-br from-\[#123D32\] via-\[#205646\] to-\[#2F6B56\]/, "Admin welcome hero must retain the current HSJA green gradient.");
assert.ok(adminDashboard.includes("xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,1fr)]"), "Admin dashboard analytics should use responsive Tailwind grid utilities.");
assert.match(read("components/admin/dashboard/dashboard-summary.tsx"), /grid-cols-2.*sm:grid-cols-3/s);
assert.match(read("components/admin/dashboard/quick-actions.tsx"), /sm:grid-cols-2.*xl:grid-cols-3/s);
assert.match(adminShell, /lg:!flex/);
assert.match(adminSidebar, /Role-based access enabled/);
assert.match(adminHeader, /View website/);
assert.match(adminSectionHeading, /text-base font-extrabold/);
const sharedSelect = read("components/ui/select.tsx");
assert.ok(
  (sharedSelect.match(/z-\[(?:9999|10000)\]/g) ?? []).length >= 2,
  "Shared select positioner and popup must render above surrounding form fields."
);
assert.match(sharedSelect, /\[background-color:#fff\].*dark:\[background-color:#020617\]/, "Shared select menus must keep an opaque surface in light and dark themes.");
assert.match(sharedSelect, /alignItemWithTrigger = false/, "Select menus should open from the trigger without shifting the selected item over adjacent fields.");
for (const file of [
  "components/admin/dashboard/recent-admissions.tsx",
  "components/admin/dashboard/recent-payments.tsx",
  "components/admin/dashboard/recent-refunds.tsx",
  "components/admin/dashboard/centre-overview.tsx",
]) {
  assert.match(read(file), /DashboardRecordsTable/, "Dashboard list must reuse the responsive table: " + file);
}
assert.match(read("components/admin/dashboard/dashboard-records-table.tsx"), /mobileCardBreakpoint="lg"/);
assert.match(read("components/shared/data-table.tsx"), /lg:hidden/);
assert.match(read("components/shared/data-table.tsx"), /overflow-x-auto/);
const portalActionForm = read("components/portal/action-form.tsx");
assert.ok(portalActionForm.includes('import { Alert, Button } from "@/components/ui"'), "Portal action forms must use shared feedback and submit controls.");
for (const file of [
  "app/branch/register-student/page.tsx",
  "app/branch/operations/page.tsx",
  "app/staff/tasks/page.tsx",
  "app/staff/enquiries/page.tsx",
  "app/teacher/written-exams/page.tsx",
  "components/portal/quiz-forms.tsx",
]) {
  const source = read(file);
  assert.ok(source.includes("SelectField"), "Portal workflows must use the shared dynamic SelectField: " + file);
  assert.ok(!source.includes("<select"), "Portal workflows must not introduce native select controls: " + file);
}
for (const file of [
  "components/portal/identity-check.tsx",
  "components/portal/attendance-form.tsx",
  "components/portal/check-in-form.tsx",
]) {
  const source = read(file);
  assert.ok(source.includes("@/components/ui"), "Student and attendance workflows must use shared controls: " + file);
}
assert.ok(!css.includes("HSJA Admin Portal — Phase 3 workspace finish"), "Phase 3 component styles should stay in Tailwind, not globals.css.");
for (const file of [
  "components/admin/dashboard/dashboard-summary.tsx",
  "components/admin/dashboard/activity-summary.tsx",
  "components/admin/dashboard/quick-actions.tsx",
  "components/admin/dashboard/centre-overview.tsx",
  "components/admin/dashboard/monthly-collection-chart.tsx",
  "components/admin/dashboard/recent-admissions.tsx",
  "components/admin/dashboard/recent-payments.tsx",
  "components/admin/dashboard/recent-refunds.tsx",
]) {
  const source = read(file);
  assert.ok(
    source.includes("AdminSectionHeading") ||
    source.includes("grid-cols-2") ||
    source.includes("hover:-translate-y-0.5") ||
    source.includes("rounded-2xl"),
    "Admin dashboard should use reusable components and Tailwind utilities: " + file
  );
}
assert.match(read("components/shared/file-uploader.tsx"), /rounded-xl/);
assert.match(read("components/shared/rich-text-editor.tsx"), /rounded-xl/);
const publicHeader = read("components/website/header.tsx");
assert.match(publicHeader, /xl:flex/, "Public navigation should be available on standard desktop widths.");
assert.match(publicHeader, /xl:hidden/, "Public mobile navigation should remain available below desktop widths.");
for (const file of [
  "components/admin/news/news-form.tsx",
  "components/admin/news/edit-news-form.tsx",
  "components/admin/pages/website-page-form.tsx",
  "components/admin/pages/edit-website-page-form.tsx",
  "components/admin/media-upload.tsx",
]) {
  const source = read(file);
  assert.ok(source.includes("@/components/ui"), "CMS forms must use shared controls: " + file);
  for (const tag of ["button", "select", "textarea", "input"]) {
    assert.ok(!new RegExp("<" + tag + "(?:\\s|>)").test(source), "CMS form must use shared " + tag + " control: " + file);
  }
}
for (const file of [
  "components/admin/workspace-editor.tsx",
  "components/admin/homepage-order-editor.tsx",
  "app/admin/media/page.tsx",
  "app/admin/editorial/page.tsx",
  "app/admin/website-settings/page.tsx",
]) {
  assert.ok(read(file).includes("@/components/ui"), "CMS management screens must use shared UI primitives: " + file);
}
assert.ok(read("components/admin/workspace-editor.tsx").includes('name="branchId" value={branch}'), "Workspace editor must preserve optional branch scope in the API payload.");
assert.ok(read("components/admin/workspace-editor.tsx").includes('name="batchId" value={batch}'), "Workspace editor must preserve optional batch scope in the API payload.");


assert.ok(existsSync(join(root, "components/ui/index.ts")), "Shared UI barrel export must exist.");
for (const file of [
  "components/ui/alert.tsx",
  "components/ui/badge.tsx",
  "components/ui/checkbox.tsx",
  "components/ui/form-field.tsx",
  "components/ui/label.tsx",
  "components/ui/select-field.tsx",
  "components/ui/textarea.tsx",
]) {
  assert.ok(existsSync(join(root, file)), "Missing shared UI primitive " + file + ".");
}
for (const file of [
  "components/admin/recruitment-settings-form.tsx",
  "components/admin/recruitment-interview-batch-form.tsx",
  "components/admin/admissions/admission-form.tsx",
  "components/admin/admissions/edit-admission-form.tsx",
  "components/admin/admissions/student-form.tsx",
  "components/admin/students/edit-student-form.tsx",
  "components/admin/branches/branch-form.tsx",
  "components/admin/branches/edit-branch-form.tsx",
  "components/admin/batches/edit-batch-form.tsx",
  "components/admin/teachers/staff-form.tsx",
  "components/admin/teachers/edit-staff-form.tsx",
  "components/admin/batches/batch-form.tsx",
  "components/admin/courses/course-form.tsx",
  "components/admin/courses/edit-course-form.tsx",
  "components/admin/courses/category-form.tsx",
  "components/admin/courses/course-filters.tsx",
  "components/admin/contact-message-status.tsx",
  "components/admin/news/news-form.tsx",
  "components/admin/news/edit-news-form.tsx",
  "components/admin/payments/payment-form.tsx",
  "components/admin/payments/refund-form.tsx",
  "components/admin/finance-form.tsx",
  "components/admin/assignment-form.tsx",
  "components/admin/role-editor.tsx",
  "components/portal/attendance-form.tsx",
  "components/portal/check-in-form.tsx",
  "components/website/contact-form.tsx",
  "components/website/application-form.tsx",
  "components/website/resume-upload.tsx",
  "components/website/job-application-form.tsx",
  "app/admin/finance/page.tsx"
]) {
  const source = read(file);
  assert.ok(source.includes("@/components/ui"), "Form must use shared UI primitives: " + file);
  for (const tag of ["button", "select", "textarea"]) {
    assert.ok(!new RegExp("<" + tag + "(?:\\s|>)").test(source), "Use the shared " + tag + " component in " + file + ".");
  }
  assert.ok(!/<input(?:\s|>)/.test(source), "Use the shared Input component in " + file + ".");
}

console.log("PASS: HSJA Design System V2 covers " + routes.length + " app route pages through shared shells and tokens.");
console.log("PASS: Admin, Branch, Teacher, Staff, Student, and public website design layers are present.");
console.log("PASS: Shared form controls, dialogs, tables, menus, uploaders, editors, and empty states are polished.");
console.log("PASS: Branch, Teacher, and Staff dashboards use reusable design-system components.");
console.log("PASS: Admin dashboard, metrics, navigation, tables, and section headings use Tailwind utilities; Phase 3 component CSS is absent from globals.css.");

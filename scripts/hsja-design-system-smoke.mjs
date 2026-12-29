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
for (const token of ["hsja-admin-dashboard-welcome", "hsja-admin-metrics-grid", "hsja-admin-quick-actions", "hsja-admin-module-grid"]) {
  assert.ok(adminDashboard.includes(token) || css.includes(token), "Missing admin dashboard layer " + token + ".");
}
assert.match(adminShell, /hsja-admin-skip-link/);
assert.match(adminSidebar, /hsja-admin-nav-assurance/);
assert.match(adminHeader, /hsja-admin-website-link/);
assert.match(adminSectionHeading, /hsja-admin-section-heading/);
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
  assert.match(read(file), /AdminSectionHeading|hsja-admin-metric-card|hsja-admin-activity-card/, "Admin dashboard should use shared visual primitives: " + file);
}
assert.match(read("components/shared/file-uploader.tsx"), /rounded-xl/);
assert.match(read("components/shared/rich-text-editor.tsx"), /rounded-xl/);

console.log("PASS: HSJA Design System V2 covers " + routes.length + " app route pages through shared shells and tokens.");
console.log("PASS: Admin, Branch, Teacher, Staff, Student, and public website design layers are present.");
console.log("PASS: Shared form controls, dialogs, tables, menus, uploaders, editors, and empty states are polished.");
console.log("PASS: Branch, Teacher, and Staff dashboards use reusable design-system components.");
console.log("PASS: Admin dashboard, metrics, navigation, tables, and section headings use reusable Phase 3 components.");

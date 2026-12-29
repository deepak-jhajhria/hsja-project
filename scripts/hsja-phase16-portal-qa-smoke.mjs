import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (path) => readFileSync(join(process.cwd(), path), "utf8");
const routes = read("lib/auth/portal-routes.ts");
const adminLayout = read("app/admin/layout.tsx");
const branchLayout = read("app/branch/layout.tsx");
const teacherLayout = read("app/teacher/layout.tsx");
const staffLayout = read("app/staff/layout.tsx");
const studentLayout = read("app/student/layout.tsx");
const portalShell = read("components/portal/portal-shell.tsx");
const branchPortal = read("components/portal/branch-portal.tsx");
const adminNavigation = read("lib/admin-navigation.ts");
const adminHeader = read("components/admin/header.tsx");
const adminSidebar = read("components/admin/sidebar.tsx");
const studentSidebar = read("app/student/student-sidebar.tsx");

for (const [role, login, home] of [
  ["ADMIN", "/auth/admin", "/admin"],
  ["BRANCH_ADMIN", "/auth/branch", "/branch"],
  ["TEACHER", "/auth/teacher", "/teacher"],
  ["STAFF", "/auth/staff", "/staff"],
  ["STUDENT", "/auth/student", "/student"],
]) {
  assert.ok(routes.includes(`role:"${role}"`) || routes.includes(`role: "${role}"`), `Missing ${role} role mapping`);
  assert.ok(routes.includes(`login:"${login}"`) || routes.includes(`login: "${login}"`), `Wrong ${role} login route`);
  assert.ok(routes.includes(`home:"${home}"`) || routes.includes(`home: "${home}"`), `Wrong ${role} dashboard route`);
}

assert.ok(adminLayout.includes('requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"])') || adminLayout.includes('requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"])'));
assert.ok(branchLayout.includes('requireBranchAccess("BRANCH_ADMIN")'));
assert.ok(teacherLayout.includes('requireBranchAccess("TEACHER")'));
assert.ok(staffLayout.includes('requireBranchAccess("STAFF")'));
assert.ok(studentLayout.includes("checkStudentPermission"));
assert.ok(studentLayout.includes('redirect("/auth/student")'));

for (const role of ["BRANCH_ADMIN", "TEACHER", "STAFF"]) {
  assert.ok(portalShell.includes(`${role}: [`), `Missing isolated ${role} navigation`);
}
for (const href of [
  "/branch/admissions", "/branch/register-student", "/branch/batches", "/branch/operations", "/branch/timetable",
  "/teacher/learning", "/teacher/curriculum", "/teacher/timetable", "/teacher/quizzes", "/teacher/written-exams",
  "/staff/enquiries", "/staff/tasks",
]) assert.ok(portalShell.includes(href), `Missing role workspace route ${href}`);

assert.ok(portalShell.includes('event.key !== "Escape"'));
assert.ok(portalShell.includes("menuButtonRef.current?.focus()"));
assert.ok(portalShell.includes('aria-expanded={mobileOpen}'));
assert.ok(portalShell.includes('aria-controls="workspace-navigation"'));

assert.ok(adminNavigation.includes("canViewAdminPath"));
assert.ok(adminNavigation.includes("filter(l=>canViewAdminPath(l.href,isSuper,grants))"));
assert.ok(adminHeader.includes("searchAdminLinks(query, groups)"));
assert.ok(adminHeader.includes('aria-label="Search authorised admin modules"'));
assert.ok(adminSidebar.includes('aria-current={current ? "page" : undefined}'));
assert.ok(adminSidebar.includes("aria-expanded={expanded}"));

for (const marker of ["checkStudentPermission", "student", "aria-current", "aria-expanded"]) {
  assert.ok(studentSidebar.includes(marker), `Student navigation must retain ${marker}`);
}

for (const marker of [
  "branchId: { in: branchIds }",
  "teachers: { some: { teacherId: user.id } }",
  "organizationId",
  "role === \"STAFF\"",
]) assert.ok(branchPortal.includes(marker), `Portal data scope must retain ${marker}`);

console.log("PASS: All five portal roles map to their own login and dashboard routes.");
console.log("PASS: Admin, Branch Admin, Teacher, Staff and Student layouts retain server-side access guards.");
console.log("PASS: Branch, Teacher and Staff navigation remain role-separated and keyboard-aware.");
console.log("PASS: Admin navigation and search remain filtered to authorised grants.");
console.log("PASS: Branch and Teacher dashboard queries remain restricted to assigned branches/batches.");
console.log("NOTE: Authenticated write workflows still require Development test accounts and remain a manual release gate.");

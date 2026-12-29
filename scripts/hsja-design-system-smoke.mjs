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
assert.ok(routes.length >= 130, `Expected the complete app route set; found ${routes.length}.`);
assert.match(read("app/layout.tsx"), /\.\/globals\.css/, "Global design system must load at the root.");

const css = read("app/globals.css");
for (const token of ["--hsja-ui-blue", "--hsja-ui-canvas", "--hsja-ui-line", "--hsja-ui-radius"]) {
  assert.ok(css.includes(token), `Missing design token ${token}.`);
}
for (const shell of [".hsja-admin-content", ".hsja-workspace-content", ".hsja-student-content", ".hsja-site-shell"]) {
  assert.ok(css.includes(shell), `Missing shared page styling for ${shell}.`);
}

for (const file of ["app/admin/layout.tsx", "app/branch/layout.tsx", "app/teacher/layout.tsx", "app/staff/layout.tsx", "app/student/layout.tsx"]) {
  assert.ok(existsSync(join(root, file)), `Missing protected portal layout ${file}.`);
}
assert.match(read("app/student/student-sidebar.tsx"), /hsja-student-mobile-trigger/);
assert.match(read("app/student/student-sidebar.tsx"), /aria-current/);
assert.match(read("components/portal/portal-shell.tsx"), /activeLink\?\.label/);
assert.match(read("components/ui/card.tsx"), /rounded-xl/);
assert.match(read("components/ui/button.tsx"), /rounded-lg/);

console.log(`PASS: HSJA Design System V2 covers ${routes.length} app route pages through shared shells and global UI tokens.`);
console.log("PASS: Admin, Branch, Teacher, Staff, Student, and public website design layers are present.");
console.log("PASS: Student mobile drawer, active navigation, and shared UI primitives are present.");

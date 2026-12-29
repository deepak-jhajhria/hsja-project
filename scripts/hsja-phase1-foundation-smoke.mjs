import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");
const pkg = JSON.parse(read("package.json"));
const shadcn = JSON.parse(read("components.json"));

function pageFiles(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return pageFiles(full);
    return entry.name === "page.tsx" ? [full] : [];
  });
}

const routes = pageFiles("app");
assert.ok(routes.length >= 130, `Expected at least 130 existing page routes; found ${routes.length}.`);

for (const dependency of [
  "next", "react", "tailwindcss", "@base-ui/react", "shadcn", "lucide-react",
  "motion", "next-themes", "sonner", "cmdk", "@tanstack/react-query",
  "@tanstack/react-table", "@tanstack/react-virtual", "recharts", "zustand",
  "react-hook-form", "zod", "@hookform/resolvers", "react-day-picker",
  "react-dropzone", "react-easy-crop", "@dnd-kit/core", "@fullcalendar/react",
  "date-fns", "pdfjs-dist", "pdf-lib", "@react-pdf/renderer", "exceljs",
  "papaparse", "@tiptap/react", "next-intl"
]) {
  assert.ok(pkg.dependencies?.[dependency], `Missing required runtime dependency: ${dependency}`);
}

assert.equal(shadcn.registries?.["@reui"], "https://reui.io/r/{style}/{name}.json",
  "Official ReUI registry must be configured.");
assert.match(shadcn.style, /^base-/, "Use a Base UI-compatible ReUI style.");

for (const file of [
  "components/providers/app-providers.tsx",
  "components/shared/data-table.tsx",\n  "components/shared/form-field.tsx",\n  "components/shared/section-card.tsx",\n  "components/shared/loading-state.tsx",\n  "components/shared/error-state.tsx",\n  "components/shared/table-toolbar.tsx",\n  "components/shared/responsive-table-frame.tsx",\n  "components/shared/visually-hidden.tsx",\n  "components/shared/index.ts",
  "components/shared/page-header.tsx",
  "components/shared/stat-card.tsx",
  "components/shared/file-uploader.tsx",
  "components/shared/calendar-view.tsx",
  "components/shared/rich-text-editor.tsx",
  "components/shared/image-cropper.tsx",
  "components/shared/sortable-list.tsx",
  "components/shared/command-menu.tsx",
  "hooks/use-ui-store.ts",
]) {
  assert.ok(existsSync(join(root, file)), `Missing reusable foundation file: ${file}`);
}

for (const file of [
  "app/admin/layout.tsx", "app/branch/layout.tsx", "app/teacher/layout.tsx",
  "app/staff/layout.tsx", "app/student/layout.tsx", "app/(website)/layout.tsx"
]) {
  assert.ok(existsSync(join(root, file)), `Missing portal/website layout: ${file}`);
}

for (const token of ["--background", "--foreground", "--primary", "--border", "--radius", "--hsja-forest"]) {
  assert.ok(read("app/globals.css").includes(token), `Missing design token: ${token}`);
}

console.log(`PASS: ${routes.length} existing application page routes discovered.`);
console.log("PASS: Core UI, data, forms, calendar, document, editor and localization dependencies are present.");
console.log("PASS: ReUI registry is configured for the existing Base UI shadcn style.");
console.log("PASS: Shared components and all portal/public layouts are present.");
console.log("NOTE: This is a source inventory smoke test, not a substitute for typecheck, lint, build or browser QA.");

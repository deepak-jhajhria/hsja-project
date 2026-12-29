import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");
const pkg = JSON.parse(read("package.json"));
const shadcn = JSON.parse(read("components.json"));
const tsconfig = JSON.parse(read("tsconfig.json"));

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
  "papaparse", "@tiptap/react", "next-intl", "embla-carousel-react", "swiper"
]) {
  assert.ok(pkg.dependencies?.[dependency] || pkg.devDependencies?.[dependency], `Missing required dependency: ${dependency}`);
}

assert.equal(shadcn.registries?.["@reui"], "https://reui.io/r/{style}/{name}.json",
  "Official ReUI registry must be configured.");
assert.match(shadcn.style, /^base-/, "Use a Base UI-compatible ReUI style.");
assert.equal(shadcn.iconLibrary, "lucide", "Lucide must be the default icon library for new components.");
assert.deepEqual(tsconfig.compilerOptions.paths["@/components/reui/*"], ["./src/components/reui/*"], "ReUI source alias must resolve registry-installed components.");

for (const dependency of [
  "@playwright/test", "vitest", "@testing-library/react", "@testing-library/jest-dom",
  "@testing-library/user-event", "msw", "axe-core", "@axe-core/playwright",
  "eslint-plugin-jsx-a11y"
]) {
  assert.ok(pkg.devDependencies?.[dependency], `Missing quality dependency: ${dependency}`);
}

for (const file of [
  "components/providers/app-providers.tsx",
  "components/shared/data-table.tsx",
  "components/shared/form-field.tsx",
  "components/shared/section-card.tsx",
  "components/shared/loading-state.tsx",
  "components/shared/error-state.tsx",
  "components/shared/table-toolbar.tsx",
  "components/shared/responsive-table-frame.tsx",
  "components/shared/visually-hidden.tsx",
  "components/shared/index.ts",
  "components/shared/page-header.tsx",
  "components/shared/stat-card.tsx",
  "components/shared/file-uploader.tsx",
  "components/shared/calendar-view.tsx",
  "components/shared/rich-text-editor.tsx",
  "components/shared/image-cropper.tsx",
  "components/shared/sortable-list.tsx",
  "components/shared/command-menu.tsx",
  "hooks/use-ui-store.ts",
  "vitest.config.ts",
  "playwright.config.ts",
  "tests/setup.ts",
  "tests/mocks/server.ts",
  "components/shared/__tests__/foundation.test.tsx",\n  "components/shared/__tests__/data-table.test.tsx",
  "tests/e2e/phase1.spec.ts"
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
console.log("PASS: ReUI registry and Lucide default icon configuration are present.");
const dataTableSource = read("components/shared/data-table.tsx");\nassert.ok(dataTableSource.includes("overflow-x-auto"), "Shared DataTable must allow horizontal scrolling.");\nassert.ok(dataTableSource.includes("tabIndex={0}"), "Shared DataTable scroll region must be keyboard focusable.");\nassert.ok(read("components/shared/file-uploader.tsx").includes("lucide-react"), "Shared FileUploader must use the standard Lucide icon library.");\n\nconsole.log("PASS: Shared components, test configuration and all portal/public layouts are present.");
console.log("NOTE: Source inventory only; run typecheck, lint, build and browser QA before marking Phase 1 complete.");

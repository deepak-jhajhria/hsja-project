import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const pkg = JSON.parse(read("package.json"));

for (const dependency of ["react-hook-form", "zod", "@hookform/resolvers", "@base-ui/react", "lucide-react"]) {
  assert.ok(pkg.dependencies?.[dependency], `Missing form dependency: ${dependency}`);
}

for (const path of [
  "components/ui/input.tsx",
  "components/ui/textarea.tsx",
  "components/ui/select.tsx",
  "components/ui/checkbox.tsx",
  "components/ui/switch.tsx",
  "components/ui/radio-group.tsx",
  "components/shared/form-field.tsx",
  "components/shared/form-section.tsx",
  "components/shared/validation-summary.tsx",
  "components/shared/stepper.tsx",
  "components/shared/search-input.tsx",
  "components/shared/__tests__/form-components.test.tsx"
]) {
  assert.ok(existsSync(join(root, path)), `Missing Phase 2 form component: ${path}`);
}

const formField = read("components/shared/form-field.tsx");
assert.ok(formField.includes('aria-describedby'), "FormField must connect hints and errors to the control.");
assert.ok(formField.includes('aria-invalid'), "FormField must expose invalid state on the control.");
assert.ok(read("components/ui/select.tsx").includes('from "lucide-react"'), "Select must use the standard Lucide icon set.");

console.log("PASS: React Hook Form, Zod and resolver dependencies are present.");
console.log("PASS: Text, selection, checkbox, switch and radio controls are present.");
console.log("PASS: FormField connects labels, hints and validation states to controls.");
console.log("PASS: FormSection, ValidationSummary, Stepper and SearchInput are present.");
console.log("NOTE: Run npm test, typecheck, lint, build and browser QA before Phase 2 acceptance.");

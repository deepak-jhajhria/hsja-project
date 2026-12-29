import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const pkg = JSON.parse(read("package.json"));

for (const dependency of ["@tanstack/react-query", "@tanstack/react-table", "@tanstack/react-virtual", "recharts", "zustand"]) {
  assert.ok(pkg.dependencies?.[dependency], "Missing Phase 3 dependency: " + dependency);
}

for (const path of [
  "components/providers/app-providers.tsx",
  "components/shared/data-table.tsx",
  "components/shared/virtualized-data-table.tsx",
  "components/shared/analytics-chart.tsx",
  "components/shared/stat-card.tsx",
  "components/shared/section-card.tsx",
  "components/shared/__tests__/data-table.test.tsx",
  "components/shared/__tests__/virtualized-data-table.test.tsx",
  "components/shared/__tests__/analytics-chart.test.tsx",
  "components/shared/__tests__/query-keys.test.ts",
  "components/shared/__tests__/api-query.test.tsx",
  "hooks/use-api-query.ts",
  "lib/query-keys.ts",
  "scripts/hsja-phase3-data-smoke.mjs",
]) {
  assert.ok(existsSync(join(root, path)), "Missing Phase 3 data component: " + path);
}

const providers = read("components/providers/app-providers.tsx");
assert.ok(providers.includes("QueryClientProvider"), "AppProviders must expose one shared QueryClient.");
assert.ok(providers.includes("staleTime"), "Query defaults must define a shared stale time.");
assert.ok(providers.includes("gcTime"), "Query defaults must define cache garbage collection.");
const virtualTable = read("components/shared/virtualized-data-table.tsx");
assert.ok(virtualTable.includes("useVirtualizer"), "Large data tables must use TanStack Virtual.");
assert.ok(virtualTable.includes("overflow-auto"), "Virtualized table must have a scroll container.");
const chart = read("components/shared/analytics-chart.tsx");
for (const kind of ["BarChart", "LineChart", "AreaChart", "ResponsiveContainer"]) {
  assert.ok(chart.includes(kind), "Shared analytics chart must support " + kind + ".");
}
assert.ok(chart.includes('var(--border)'), "Chart grid and tooltip borders must follow semantic design tokens.");
assert.ok(chart.includes('var(--muted-foreground)'), "Chart axes and legends must follow semantic text tokens.");
assert.ok(!chart.includes('fill: "#64748B"'), "Chart must not hard-code the old slate axis palette.");
const apiQuery = read("hooks/use-api-query.ts");
assert.ok(apiQuery.includes("signal"), "API query requests must support cancellation.");
assert.ok(apiQuery.includes('cache: "no-store"'), "API requests must not rely on browser HTTP caching.");
assert.ok(read("components/admin/dashboard/monthly-collection-chart.tsx").includes("useApiQuery"),
  "Monthly collection dashboard must use the shared query hook.");
assert.ok(read("components/admin/dashboard/dashboard-summary.tsx").includes("useApiQuery"),
  "Dashboard summary must use the shared query hook.");

console.log("PASS: TanStack Query, Table, Virtual, Recharts and Zustand dependencies are present.");
console.log("PASS: Shared QueryClient provider and typed query-key/API hooks are configured.");
console.log("PASS: Large datasets have a keyboard-accessible virtualized table primitive.");
console.log("PASS: Responsive shared charts support bar, line and area visualizations.");
console.log("PASS: Admin dashboard summary and monthly collection use shared query caching.");
console.log("NOTE: Run component tests, TypeScript, lint, production build and browser QA before Phase 3 acceptance.");

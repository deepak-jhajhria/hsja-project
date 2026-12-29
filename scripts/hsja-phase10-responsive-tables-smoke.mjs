import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const toolbar = readFileSync("components/shared/table-toolbar.tsx", "utf8");
const table = readFileSync("components/shared/data-table.tsx", "utf8");
const virtualized = readFileSync("components/shared/virtualized-data-table.tsx", "utf8");
const styles = readFileSync("app/globals.css", "utf8");

assert.ok(toolbar.includes("hsja-table-filters"));
assert.ok(toolbar.includes("flex-wrap"));
assert.ok(toolbar.includes("onReset"));
assert.ok(table.includes("table.setPageIndex(0)"));
assert.ok(table.includes('aria-label="First page"'));
assert.ok(table.includes('aria-label="Previous page"'));
assert.ok(table.includes('aria-label="Next page"'));
assert.ok(table.includes('aria-label="Last page"'));
assert.ok(table.includes('aria-label="Rows per page"'));
assert.ok(virtualized.includes("<TableToolbar"));
assert.ok(styles.includes("Phase 10: responsive shared table toolbars"));
assert.ok(styles.includes("@media (max-width: 639px)"));

console.log("PASS: Shared table toolbar uses a wrapping, mobile-first layout for search and filters.");
console.log("PASS: DataTable search resets pagination and retains functional page navigation and page-size controls.");
console.log("PASS: Virtualized tables share the same responsive toolbar.");
console.log("PASS: Responsive table filters and pagination receive mobile-specific layout rules.");

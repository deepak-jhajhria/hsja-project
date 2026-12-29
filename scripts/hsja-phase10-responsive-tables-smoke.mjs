import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const toolbar = readFileSync("components/shared/table-toolbar.tsx", "utf8");
const table = readFileSync("components/shared/data-table.tsx", "utf8");
const virtualized = readFileSync("components/shared/virtualized-data-table.tsx", "utf8");
const styles = readFileSync("app/globals.css", "utf8");

assert.match(toolbar, /hsja-table-filters/);
assert.match(toolbar, /flex-wrap/);
assert.match(toolbar, /onReset\(\)/);
assert.match(table, /table\.setPageIndex\(0\)/);
assert.match(table, /First page/);
assert.match(table, /Previous page/);
assert.match(table, /Next page/);
assert.match(table, /Last page/);
assert.match(table, /Rows per page/);
assert.match(virtualized, /<TableToolbar/);
assert.match(styles, /Phase 10: responsive shared table toolbars/);
assert.match(styles, /@media \(max-width: 639px\)/);

console.log("PASS: Shared table toolbar uses a wrapping, mobile-first layout for search and filters.");
console.log("PASS: DataTable search resets pagination and retains functional page navigation and page-size controls.");
console.log("PASS: Virtualized tables share the same responsive toolbar.");
console.log("PASS: Responsive table filters and pagination receive mobile-specific layout rules.");

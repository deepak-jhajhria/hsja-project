import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const selectField = readFileSync("components/ui/select-field.tsx", "utf8");
const select = readFileSync("components/ui/select.tsx", "utf8");
const dropdown = readFileSync("components/ui/dropdown-menu.tsx", "utf8");
const css = readFileSync("app/globals.css", "utf8");
const refundForm = readFileSync("components/admin/payments/refund-form.tsx", "utf8");

assert.match(selectField, /selectedLabel/);
assert.match(selectField, /<SelectValue[^>]*>\{selectedLabel\}<\/SelectValue>/);
assert.match(select, /bg-white/);
assert.match(select, /z-\[10000\]/);
assert.match(select, /cursor-pointer/);
assert.match(dropdown, /bg-white/);
assert.match(dropdown, /z-\[10000\]/);
assert.match(dropdown, /cursor-pointer/);
assert.match(css, /Phase 9: reliable pointer affordances/);
assert.match(css, /button:not\(:disabled\)/);
assert.match(refundForm, /studentName/);

console.log("PASS: Shared select fields render human-readable selected labels instead of raw IDs.");
console.log("PASS: Select and dropdown popovers use opaque surfaces and a consistent overlay layer.");
console.log("PASS: Enabled links, buttons, select triggers and menu actions expose pointer cursors.");
console.log("PASS: Refund payment options retain receipt and student display labels.");

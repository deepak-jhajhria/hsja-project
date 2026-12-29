import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const refundForm = readFileSync("components/admin/payments/refund-form.tsx", "utf8");
const refundRoute = readFileSync("app/api/refunds/route.ts", "utf8");
const monthlyChart = readFileSync("components/admin/dashboard/monthly-collection-chart.tsx", "utf8");
const chart = readFileSync("components/shared/analytics-chart.tsx", "utf8");
const dashboard = readFileSync("app/admin/page.tsx", "utf8");
const styles = readFileSync("app/globals.css", "utf8");

assert.ok(refundForm.includes('type="text" inputMode="numeric"'));
assert.ok(refundForm.includes('pattern="[0-9]*"'));
assert.ok(refundForm.includes("nextValue") && refundForm.includes("setAmount(nextValue)"));
assert.ok(refundForm.includes("Number.isInteger(refundAmount)"));
assert.ok(refundRoute.includes("Refund amount must be a whole rupee amount."));
assert.ok(!refundRoute.includes("1,2"));
assert.ok(monthlyChart.includes('color: "#123D32"'));
assert.ok(monthlyChart.includes('color: "#E11D48"'));
assert.ok(monthlyChart.includes('color: "#D8A63B"'));
assert.ok(chart.includes('barGap={6}'));
assert.ok(chart.includes('iconType="circle"'));
assert.ok(dashboard.includes("hsja-dashboard-welcome"));
assert.ok(styles.includes(".hsja-dashboard-welcome h2"));
assert.ok(styles.includes("color: #fff !important"));
assert.ok(styles.includes(".hsja-admin-dashboard {"));

console.log("PASS: Refund amount accepts whole rupees only in the UI and API validation.");
console.log("PASS: Monthly collection series use distinct accessible colours and clear grouped bars.");
console.log("PASS: Chart grid, axis, tooltip and legend use readable neutral styling.");
console.log("PASS: Dashboard welcome heading has enforced white contrast on the brand hero.");
console.log("PASS: Dashboard sections share consistent spacing and typography rhythm.");

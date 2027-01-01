import {readFileSync} from "node:fs";import assert from "node:assert/strict";
const r=p=>readFileSync(p,"utf8");
assert(r("prisma/schema.prisma").includes("model Donation"));
assert(r("prisma/migrations/20270101120000_donation_module/migration.sql").includes('CREATE TABLE "Donation"'));
assert(r("app/donate/page.tsx").includes("91878501@ubin"));
assert(r("app/api/donations/route.ts").includes('status:"PENDING"'));
assert(r("app/api/admin/donations/route.ts").includes('status:"VERIFIED"'));
assert(r("app/donation-receipt/[id]/page.tsx").includes('status:"VERIFIED"'));
console.log("PASS: HSJA donation module structural checks.");

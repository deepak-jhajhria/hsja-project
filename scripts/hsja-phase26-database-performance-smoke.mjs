import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (path) => readFileSync(join(process.cwd(), path), "utf8");
const poolConfig = read("lib/database-pool-config.ts");
const prisma = read("lib/prisma.ts");
const prismaConfig = read("prisma.config.ts");
const packageJson = JSON.parse(read("package.json"));
const indexMigration = read("prisma/migrations/20261223143000_add_query_performance_indexes/migration.sql");
const audit = read("scripts/hsja-phase26-database-audit.mjs");

for (const field of ["max:", "connectionTimeoutMillis:", "idleTimeoutMillis:"]) {
  assert.ok(poolConfig.includes(field), "Missing pool setting " + field);
}
assert.ok(poolConfig.includes("DATABASE_POOL_MAX"));
assert.ok(poolConfig.includes("DATABASE_CONNECTION_TIMEOUT_MS"));
assert.ok(poolConfig.includes("DATABASE_IDLE_TIMEOUT_MS"));
assert.ok(prisma.includes("getDatabasePoolConfig"));
assert.ok(prisma.includes("...getDatabasePoolConfig()"));
assert.ok(prisma.includes("globalForPrisma.prisma ??"));
assert.ok(prismaConfig.includes('env("DIRECT_URL")'), "Prisma CLI must use the direct URL");
assert.ok(packageJson.scripts["audit:database"]);
assert.ok(packageJson.scripts["test:phase26"]);

for (const indexName of [
  "Admission_branchId_status_admissionDate_idx",
  "Payment_status_paidAt_idx",
  "PaymentRefund_status_processedAt_idx",
  "WebsitePage_isPublished_isArchived_publishedAt_idx",
  "News_isPublished_isArchived_publishedAt_idx",
]) {
  assert.ok(indexMigration.includes(indexName), "Missing existing query index " + indexName);
}

assert.ok(audit.includes('HSJA_DB_AUDIT_TARGET !== "DEVELOPMENT"'));
assert.ok(audit.includes("HSJA_DEVELOPMENT_DATABASE_NAME"));
assert.ok(audit.includes("HSJA_DEVELOPMENT_DATABASE_HOST"));
assert.ok(audit.includes("configuredDatabaseHost !== expectedDatabaseHost"));
assert.ok(audit.includes("identity.rows[0]?.database_name !== expectedDatabaseName"));
assert.ok(audit.includes("BEGIN READ ONLY"));
assert.ok(audit.includes("pg_indexes"));
assert.ok(audit.includes("pg_stat_user_tables"));

console.log("PASS: Prisma uses a bounded, configurable PostgreSQL pool.");
console.log("PASS: runtime DATABASE_URL and Prisma CLI DIRECT_URL remain separate.");
console.log("PASS: existing dashboard/report query indexes are documented and inventoried.");
console.log("PASS: database audit is Development-only and read-only.");
console.log("NOTE: live query plans and Neon connection quotas still require Development database review.");

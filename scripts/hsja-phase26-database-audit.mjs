import "dotenv/config";
import { Pool } from "pg";

const expectedIndexes = [
  "Admission_branchId_status_admissionDate_idx",
  "Payment_status_paidAt_idx",
  "PaymentRefund_status_processedAt_idx",
  "WebsitePage_isPublished_isArchived_publishedAt_idx",
  "News_isPublished_isArchived_publishedAt_idx",
];
const auditedTables = ["Admission", "Payment", "PaymentRefund", "WebsitePage", "News"];

if (process.env.HSJA_DB_AUDIT_TARGET !== "DEVELOPMENT") {
  throw new Error("Set HSJA_DB_AUDIT_TARGET=DEVELOPMENT. This audit is restricted to Development.");
}
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Keep the connection string private.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
  connectionTimeoutMillis: 5_000,
  idleTimeoutMillis: 10_000,
});

let client;
try {
  client = await pool.connect();
  await client.query("BEGIN READ ONLY");

  const identity = await client.query(
    "SELECT current_database() AS database_name, current_schema() AS schema_name",
  );
  const indexes = await client.query(
    "SELECT indexname FROM pg_indexes WHERE schemaname = current_schema() AND indexname = ANY($1::text[]) ORDER BY indexname",
    [expectedIndexes],
  );
  const tableStats = await client.query(
    "SELECT relname AS table_name, seq_scan, idx_scan, n_live_tup FROM pg_stat_user_tables WHERE relname = ANY($1::text[]) ORDER BY relname",
    [auditedTables],
  );

  const found = new Set(indexes.rows.map((row) => row.indexname));
  const missing = expectedIndexes.filter((name) => !found.has(name));

  process.stdout.write(
    JSON.stringify(
      {
        target: "DEVELOPMENT",
        database: identity.rows[0]?.database_name ?? "unknown",
        schema: identity.rows[0]?.schema_name ?? "unknown",
        expectedIndexCount: expectedIndexes.length,
        foundIndexCount: found.size,
        missingIndexes: missing,
        tableStats: tableStats.rows,
        note: "Statistics are cumulative PostgreSQL counters, not query latency or proof that an index is optimal.",
      },
      null,
      2,
    ) + "\\n",
  );

  await client.query("ROLLBACK");
  if (missing.length > 0) process.exitCode = 1;
} catch {
  if (client) await client.query("ROLLBACK").catch(() => undefined);
  process.stderr.write(
    "Development database audit failed. Check the private DATABASE_URL and Development database access.\\n",
  );
  process.exitCode = 1;
} finally {
  client?.release();
  await pool.end();
}

import "dotenv/config";
import { Pool } from "pg";
import {
  assertFileIsClean,
  MalwareDetectedError,
} from "../lib/security/malware-scanner.ts";

const APPLY = process.argv.includes("--apply");
const BATCH_SIZE = 25;
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });

const targets = [
  { name: "student documents", table: '"StudentDocument"', mime: '"mimeType"' },
  { name: "recruitment documents", table: '"ApplicationDocument"', mime: '"mimeType"' },
  { name: "recruitment resumes", table: '"ApplicationResume"', mime: "'application/pdf'::text" },
  { name: "admin media", table: '"MediaAsset"', mime: '"mimeType"' },
  { name: "legal records", table: '"LegalRecord"', mime: "'application/pdf'::text" },
];

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Use the existing private Development .env.");
}
if (APPLY && process.env.HSJA_RESCAN_TARGET !== "DEVELOPMENT") {
  throw new Error("Write mode requires HSJA_RESCAN_TARGET=DEVELOPMENT.");
}

const totals = { clean: 0, infected: 0, skipped: 0 };
try {
  for (const target of targets) {
    let cursorAt = null;
    let cursorId = null;
    while (true) {
      const result = await pool.query(
        `SELECT "id", "fileData", ${target.mime} AS "mimeType", "createdAt"
         FROM ${target.table}
         WHERE "scanStatus" = 'UNSCANNED'
           AND "fileData" IS NOT NULL
           AND ($1::timestamptz IS NULL OR ("createdAt", "id") > ($1::timestamptz, $2::uuid))
         ORDER BY "createdAt", "id"
         LIMIT $3`,
        [cursorAt, cursorId, BATCH_SIZE],
      );
      if (result.rows.length === 0) break;

      for (const row of result.rows) {
        cursorAt = row.createdAt;
        cursorId = row.id;
        let status;
        try {
          await assertFileIsClean(row.fileData, row.mimeType);
          status = "CLEAN";
          totals.clean += 1;
        } catch (error) {
          if (error instanceof MalwareDetectedError) {
            status = "INFECTED";
            totals.infected += 1;
          } else {
            throw error;
          }
        }

        if (APPLY) {
          await pool.query(
            `UPDATE ${target.table}
             SET "scanStatus" = $1
             WHERE "id" = $2 AND "scanStatus" = 'UNSCANNED'`,
            [status, row.id],
          );
        }
      }
    }
    process.stdout.write(`Scanned ${target.name}.\\n`);
  }
  process.stdout.write(
    `${APPLY ? "APPLIED" : "DRY RUN"} — clean: ${totals.clean}, infected: ${totals.infected}, skipped: ${totals.skipped}.\\n`,
  );
} catch (error) {
  process.stderr.write("Legacy rescan stopped safely. No unscanned file was marked clean.\n");
  process.stderr.write(error instanceof MalwareDetectedError ? "Malware was detected.\n" : "Scanner or database unavailable.\n");
  process.exitCode = 1;
} finally {
  await pool.end();
}

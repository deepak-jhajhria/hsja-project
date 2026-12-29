# HSJA Phase 26 — Database Performance & Connection Management

## Objective

Reduce avoidable PostgreSQL connection pressure in the Vercel/serverless runtime, preserve a clear separation between runtime and migration connections, and provide a safe Development-only database index/statistics audit.

## Implemented

- Added a shared PostgreSQL pool configuration for the Prisma 7 `@prisma/adapter-pg` adapter.
- Default per-runtime pool size is 3, rather than node-postgres' default of 10.
- Added explicit 5-second connection acquisition timeout and 10-second idle timeout.
- Added bounded, optional environment overrides:
  - `DATABASE_POOL_MAX`: 1–10 (default 3).
  - `DATABASE_CONNECTION_TIMEOUT_MS`: 1,000–30,000 (default 5,000).
  - `DATABASE_IDLE_TIMEOUT_MS`: 1,000–60,000 (default 10,000).
- Preserved the existing Prisma singleton pattern.
- Preserved the existing connection split: application runtime uses `DATABASE_URL`; Prisma CLI configuration uses `DIRECT_URL`.
- Added a read-only Development audit for the five existing query indexes and PostgreSQL table scan counters.
- No schema changes or database migrations are included in Phase 26.

## Why the pool is bounded

Prisma ORM 7 delegates PostgreSQL pooling to the `pg` driver when using `PrismaPg`. Its default maximum is 10 connections and its default connection timeout is unlimited. A serverless deployment can have multiple warm instances, each with its own pool. A smaller per-instance pool reduces the risk of exhausting the Neon connection budget; the correct total still depends on the number of concurrent Vercel instances and the selected Neon plan.

References:
- [Prisma ORM 7 connection pool](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections/connection-pool)
- [Prisma ORM 7 PostgreSQL connection strings](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql)

## Environment configuration

The defaults work without adding new environment variables. If a change is required after observing Development metrics, set the following as server-only values in the relevant hosting environment:

```env
DATABASE_POOL_MAX=3
DATABASE_CONNECTION_TIMEOUT_MS=5000
DATABASE_IDLE_TIMEOUT_MS=10000
```

Do not change the existing private `DATABASE_URL` or `DIRECT_URL` values as part of this phase. Confirm that runtime `DATABASE_URL` uses the Neon pooled endpoint and Prisma CLI `DIRECT_URL` uses the direct endpoint before changing either value. Never paste connection strings or credentials into chat or commit them.

## Development audit

Back up or create a disposable Neon Development branch first. With the existing private Development `.env` loaded, run:

```bash
HSJA_DB_AUDIT_TARGET=DEVELOPMENT npm run audit:database
```

The audit requires three independent confirmations before connecting: the explicit `HSJA_DB_AUDIT_TARGET=DEVELOPMENT` flag, the exact expected database name in `HSJA_DEVELOPMENT_DATABASE_NAME`, and the exact expected host in `HSJA_DEVELOPMENT_DATABASE_HOST`. It compares both name and host with the actual connection before reading statistics. If either identity does not match, it exits without running the audit queries.

Example (replace both placeholders with values copied from the Neon Development connection details; never use Production values):

```bash
HSJA_DB_AUDIT_TARGET=DEVELOPMENT \
HSJA_DEVELOPMENT_DATABASE_NAME="<exact-development-database-name>" \
HSJA_DEVELOPMENT_DATABASE_HOST="<exact-development-host>" \
npm run audit:database
```

The audit opens a read-only transaction and checks the existing Admission, Payment, PaymentRefund, WebsitePage and News indexes. It reports cumulative PostgreSQL sequential/index scan counters. It does not create, drop, or modify indexes, records, or schema.

The counters are workload-dependent and resettable. A high sequential-scan count alone is not proof that an index is missing or needed. Review representative query plans with `EXPLAIN (ANALYZE, BUFFERS)` using safe Development data before proposing any index change.

## Validation

```bash
npm run test:phase26
npx tsc --noEmit --incremental false
npm run lint
npm run build
```

Then run the Development audit. Record the database plan/compute size, Neon pooled/direct connection limits, Vercel maximum concurrent instances, and observed peak connections before tuning `DATABASE_POOL_MAX`.

## Safety and release gates

- No production database credentials or data were accessed.
- No schema migration, index creation/drop, financial calculation, API contract, authentication, or permission change is included.
- Do not run the audit against Production; the script requires `HSJA_DB_AUDIT_TARGET=DEVELOPMENT`.
- Source tests do not prove actual Neon/Vercel connection counts or query latency. Those remain manual Development and provider-dashboard checks.
- Phase 25 malware scanning remains deferred and must not be merged or migrated as part of this phase.

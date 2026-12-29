type DatabaseEnvironment = Record<string, string | undefined>;

function readBoundedInteger(
  value: string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (value === undefined || value.trim() === "" || !/^\\d+$/.test(value.trim())) {
    return fallback;
  }

  const parsed = Number(value.trim());
  if (!Number.isSafeInteger(parsed)) return fallback;

  return Math.min(maximum, Math.max(minimum, parsed));
}

/**
 * Conservative per-runtime PostgreSQL pool settings.
 *
 * Serverless deployments can create multiple warm application instances. Keep
 * the per-instance pool small and tune the aggregate against the Neon plan.
 */
export function getDatabasePoolConfig(env: DatabaseEnvironment = process.env) {
  return {
    max: readBoundedInteger(env.DATABASE_POOL_MAX, 3, 1, 10),
    connectionTimeoutMillis: readBoundedInteger(
      env.DATABASE_CONNECTION_TIMEOUT_MS,
      5_000,
      1_000,
      30_000,
    ),
    idleTimeoutMillis: readBoundedInteger(
      env.DATABASE_IDLE_TIMEOUT_MS,
      10_000,
      1_000,
      60_000,
    ),
  };
}

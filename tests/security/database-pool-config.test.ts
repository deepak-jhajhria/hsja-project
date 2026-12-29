import { describe, expect, it } from "vitest";
import { getDatabasePoolConfig } from "../../lib/database-pool-config";

describe("PostgreSQL pool configuration", () => {
  it("uses conservative serverless-safe defaults", () => {
    expect(getDatabasePoolConfig({})).toEqual({
      max: 3,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 10_000,
    });
  });

  it("accepts valid operator overrides", () => {
    expect(
      getDatabasePoolConfig({
        DATABASE_POOL_MAX: "6",
        DATABASE_CONNECTION_TIMEOUT_MS: "8000",
        DATABASE_IDLE_TIMEOUT_MS: "20000",
      }),
    ).toEqual({
      max: 6,
      connectionTimeoutMillis: 8_000,
      idleTimeoutMillis: 20_000,
    });
  });

  it("bounds pool size to the supported safe range", () => {
    expect(getDatabasePoolConfig({ DATABASE_POOL_MAX: "99" }).max).toBe(10);
    expect(getDatabasePoolConfig({ DATABASE_POOL_MAX: "0" }).max).toBe(1);
  });

  it.each(["", "many", "-1", "1.5", "1e3", "999999999999999999999"])(
    "uses the default for invalid pool size %s",
    (value) => {
      expect(getDatabasePoolConfig({ DATABASE_POOL_MAX: value }).max).toBe(3);
    },
  );

  it("bounds timeout values and falls back for invalid values", () => {
    expect(
      getDatabasePoolConfig({
        DATABASE_CONNECTION_TIMEOUT_MS: "100",
        DATABASE_IDLE_TIMEOUT_MS: "999999",
      }),
    ).toEqual({
      max: 3,
      connectionTimeoutMillis: 1_000,
      idleTimeoutMillis: 60_000,
    });

    expect(
      getDatabasePoolConfig({
        DATABASE_CONNECTION_TIMEOUT_MS: "infinite",
        DATABASE_IDLE_TIMEOUT_MS: "-5",
      }),
    ).toEqual({
      max: 3,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 10_000,
    });
  });
});

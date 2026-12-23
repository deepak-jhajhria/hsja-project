import assert from "node:assert/strict";
import test from "node:test";
import {
  isDevelopmentEmailChangeEnabled,
  type AdminEmailChangeEnvironment,
} from "./admin-email-change";

const pooledDatabaseUrl =
  "postgresql://ep-noisy-cloud-biuwpxoy-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb";
const directDatabaseUrl =
  "postgresql://ep-noisy-cloud-biuwpxoy.c-5.ap-southeast-1.aws.neon.tech/neondb";
const authUrl =
  "https://ep-noisy-cloud-biuwpxoy.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth";

function configuration(
  overrides: Partial<AdminEmailChangeEnvironment> = {},
): AdminEmailChangeEnvironment {
  return {
    DATABASE_URL: pooledDatabaseUrl,
    DIRECT_URL: directDatabaseUrl,
    NEON_AUTH_BASE_URL: authUrl,
    ...overrides,
  };
}

test("accepts the Development pooled database hostname", () => {
  assert.equal(isDevelopmentEmailChangeEnabled(configuration()), true);
});

test("accepts the Development direct hostname in DIRECT_URL", () => {
  assert.equal(
    isDevelopmentEmailChangeEnabled(
      configuration({ DIRECT_URL: directDatabaseUrl }),
    ),
    true,
  );
});

test("accepts the Development direct hostname in DATABASE_URL", () => {
  assert.equal(
    isDevelopmentEmailChangeEnabled(
      configuration({ DATABASE_URL: directDatabaseUrl }),
    ),
    true,
  );
});

test("accepts the exact Development Auth hostname", () => {
  assert.equal(isDevelopmentEmailChangeEnabled(configuration()), true);
});

test("rejects Production endpoint hostnames", () => {
  const productionDatabaseUrl =
    "postgresql://ep-production-example.c-5.ap-southeast-1.aws.neon.tech/neondb";
  const productionAuthUrl =
    "https://ep-production-example.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth";

  assert.equal(
    isDevelopmentEmailChangeEnabled(
      configuration({ DATABASE_URL: productionDatabaseUrl }),
    ),
    false,
  );
  assert.equal(
    isDevelopmentEmailChangeEnabled(
      configuration({ NEON_AUTH_BASE_URL: productionAuthUrl }),
    ),
    false,
  );
});

test("rejects unknown branch hostnames and prefix lookalikes", () => {
  const unknownDatabaseUrl =
    "postgresql://user:password@ep-noisy-cloud-biuwpxoy-other.c-5.ap-southeast-1.aws.neon.tech/neondb";

  assert.equal(
    isDevelopmentEmailChangeEnabled(
      configuration({ DATABASE_URL: unknownDatabaseUrl }),
    ),
    false,
  );
});

test("rejects missing or malformed environment URLs", () => {
  for (const key of ["DATABASE_URL", "DIRECT_URL", "NEON_AUTH_BASE_URL"] as const) {
    assert.equal(isDevelopmentEmailChangeEnabled(configuration({ [key]: undefined })), false);
    assert.equal(isDevelopmentEmailChangeEnabled(configuration({ [key]: "not-a-url" })), false);
  }
});

import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export async function consumeRateLimit(input: { key: string; limit: number; windowMs: number }) {
  const now = new Date();
  const windowStart = new Date(Math.floor(now.getTime() / input.windowMs) * input.windowMs);
  const resetAt = new Date(windowStart.getTime() + input.windowMs);
  const key = createHash("sha256").update(input.key).digest("hex");
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "RateLimitBucket" ("id", "key", "count", "windowStart", "expiresAt")
    VALUES (gen_random_uuid()::text, ${key}, 1, ${windowStart}, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimitBucket"."windowStart" = ${windowStart}
        THEN "RateLimitBucket"."count" + 1 ELSE 1 END,
      "windowStart" = ${windowStart}, "expiresAt" = ${resetAt}
    RETURNING "count"
  `;
  const count = Number(rows[0]?.count ?? input.limit + 1);
  return { allowed: count <= input.limit, remaining: Math.max(0, input.limit - count), resetAt };
}

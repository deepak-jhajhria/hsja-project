import { createHmac, timingSafeEqual } from "node:crypto";

const DEVELOPMENT_ENDPOINT = "ep-noisy-cloud-biuwpxoy";
const DEVELOPMENT_DATABASE_HOST = `${DEVELOPMENT_ENDPOINT}.c-5.ap-southeast-1.aws.neon.tech`;
const DEVELOPMENT_POOLED_DATABASE_HOST = `${DEVELOPMENT_ENDPOINT}-pooler.c-5.ap-southeast-1.aws.neon.tech`;
const DEVELOPMENT_AUTH_HOST = `${DEVELOPMENT_ENDPOINT}.neonauth.c-5.ap-southeast-1.aws.neon.tech`;

export type AdminEmailChangeEnvironment = {
  DATABASE_URL?: string;
  DIRECT_URL?: string;
  NEON_AUTH_BASE_URL?: string;
};

export function isDevelopmentEmailChangeEnabled(
  environment: AdminEmailChangeEnvironment = {
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL,
    NEON_AUTH_BASE_URL: process.env.NEON_AUTH_BASE_URL,
  },
) {
  const values = [
    environment.DATABASE_URL,
    environment.DIRECT_URL,
    environment.NEON_AUTH_BASE_URL,
  ];
  if (values.some((value) => !value)) return false;

  const urls = values.map((value) => {
    try {
      return new URL(value!);
    } catch {
      return null;
    }
  });
  if (urls.some((url) => url === null)) return false;

  const [databaseUrl, directUrl, authUrl] = urls;
  return (
    (databaseUrl!.protocol === "postgres:" || databaseUrl!.protocol === "postgresql:") &&
    [DEVELOPMENT_DATABASE_HOST, DEVELOPMENT_POOLED_DATABASE_HOST].includes(
      databaseUrl!.hostname,
    ) &&
    (directUrl!.protocol === "postgres:" || directUrl!.protocol === "postgresql:") &&
    directUrl!.hostname === DEVELOPMENT_DATABASE_HOST &&
    authUrl!.protocol === "https:" &&
    authUrl!.hostname === DEVELOPMENT_AUTH_HOST
  );
}

export function hashAdminEmailOtp(userId: string, email: string, otp: string) {
  const secret = process.env.EMAIL_OTP_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Email OTP HMAC is not configured.");
  }
  return createHmac("sha256", secret)
    .update(`${userId}:${email}:${otp}`)
    .digest("hex");
}

export function matchesAdminEmailOtp(expectedHash: string, actualHash: string) {
  const expected = Buffer.from(expectedHash, "hex");
  const actual = Buffer.from(actualHash, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function escapeAdminEmailHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

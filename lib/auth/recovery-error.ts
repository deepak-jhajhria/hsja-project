// Neon can throw an AuthHttpError with the raw response nested in .error,
// or return a Better Auth error directly. Never display upstream messages.
export function recoveryErrorKind(error: unknown) {
  if (!error || typeof error !== "object") return "unavailable";
  const details = "error" in error && error.error && typeof error.error === "object"
    ? error.error
    : error;
  if ("status" in details && details.status === 429) return "limited";
  if ("code" in details) {
    if (details.code === "INVALID_EMAIL") return "invalid-email";
    if (details.code === "INVALID_TOKEN" || details.code === "TOKEN_EXPIRED") return "invalid-link";
  }
  return "unavailable";
}

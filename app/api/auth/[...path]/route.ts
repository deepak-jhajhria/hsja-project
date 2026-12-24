
import { auth } from "@/lib/auth/server";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { NEON_AUTH_NETWORK_ERROR_CODES } from "@neon/auth/next/server";

const handlers = auth.handler();
export const { GET, PUT, DELETE, PATCH } = handlers;

function recoveryError(status: number, code: string) {
  return Response.json({ code }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const path = (await context.params).path.join("/");
  if (path !== "request-password-reset" && path !== "reset-password") {
    return handlers.POST(request, context);
  }

  try {
    // Separate buckets so requesting a link never uses up password update attempts.
    const address = request.headers.get("x-vercel-forwarded-for") ??
      request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip");
    const rate = await consumeRateLimit({
      key: `recovery:${path}:${address?.split(",")[0].trim() || "unknown"}`,
      limit: 10,
      windowMs: 5 * 60 * 1000,
    });
    if (!rate.allowed) return recoveryError(429, "TOO_MANY_REQUESTS");

    const response = await handlers.POST(request, context);
    if (response.status === 429) return recoveryError(429, "TOO_MANY_REQUESTS");
    if (path === "reset-password") return response;

    // Only surface request-wide failures. Never relay recipient-specific mail errors.
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const code = body?.code;
      console.warn("Neon password recovery request failed", { status: response.status });
      if (code === "VALIDATION_ERROR" || code === "INVALID_EMAIL") {
        return recoveryError(400, "INVALID_EMAIL");
      }
      if (NEON_AUTH_NETWORK_ERROR_CODES.includes(code) ||
          ["INVALID_ORIGIN", "INVALID_REDIRECT_URL", "INVALID_CALLBACK_URL", "RESET_PASSWORD_DISABLED"].includes(code)) {
        return recoveryError(503, "RECOVERY_UNAVAILABLE");
      }
    }

    return Response.json(
      { status: true, message: "If eligible, check your email for a reset link." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    console.error("Password recovery service unavailable");
    return recoveryError(503, "RECOVERY_UNAVAILABLE");
  }
}

import { NextRequest, NextResponse } from "next/server";

const MAX_API_BODY_BYTES = 1_048_576; // 1 MiB for JSON APIs
const MAX_DOCUMENT_BODY_BYTES = 6_000_000; // 5 MiB file plus multipart overhead

/**
 * Browser-facing API perimeter checks.
 *
 * This is defense in depth only. Each API handler must still authenticate
 * the caller, authorize the requested resource and validate its input.
 * Neon Auth endpoints are excluded because the auth SDK owns their protocol.
 */
export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (!pathname.startsWith("/api/") || pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  const method = request.method.toUpperCase();
  const isMutation = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  if (isMutation) {
    // Fetch Metadata blocks browser-originated cross-site mutations, including
    // requests where the browser omits the Origin header.
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite === "cross-site") {
      return NextResponse.json(
        { success: false, message: "Cross-site request rejected." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const origin = request.headers.get("origin");
    if (origin) {
      try {
        const originUrl = new URL(origin);
        // Compare the full origin (scheme + host + port), not just host.
        if (originUrl.origin !== request.nextUrl.origin) {
          return NextResponse.json(
            { success: false, message: "Cross-origin request rejected." },
            { status: 403, headers: { "Cache-Control": "no-store" } }
          );
        }
      } catch {
        return NextResponse.json(
          { success: false, message: "Invalid request origin." },
          { status: 403, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    const contentLength = request.headers.get("content-length");
    if (contentLength !== null) {
      // Reject malformed, negative, non-integer and oversized declarations.
      if (!/^\d+$/.test(contentLength)) {
        return NextResponse.json(
          { success: false, message: "Invalid request content length." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }

      const isDocumentUpload = (pathname === "/api/student/documents" || pathname === "/api/admin/media" || pathname === "/api/admin/legal" || pathname === "/api/applications/documents" || pathname === "/api/applications/resume") && method === "POST";
      const maxBodyBytes = isDocumentUpload ? MAX_DOCUMENT_BODY_BYTES : MAX_API_BODY_BYTES;
      if (Number(contentLength) > maxBodyBytes) {
        return NextResponse.json(
          { success: false, message: "Request body is too large." },
          { status: 413, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    const hasDeclaredBody =
      (contentLength !== null && Number(contentLength) > 0) ||
      request.headers.has("transfer-encoding");

    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    const isDocumentUpload = (pathname === "/api/student/documents" || pathname === "/api/admin/media" || pathname === "/api/admin/legal" || pathname === "/api/applications/documents" || pathname === "/api/applications/resume") && method === "POST";
    const validType = contentType.includes("application/json") ||
      (isDocumentUpload && contentType.startsWith("multipart/form-data;"));
    if (hasDeclaredBody && !validType) {
      return NextResponse.json(
        { success: false, message: "Unsupported request Content-Type." },
        { status: 415, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  // API responses may contain student, staff, admission or payment data.
  // Prevent shared/proxy/browser caches from retaining these responses.
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};

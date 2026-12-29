// @vitest-environment node
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../../proxy";

const APP_ORIGIN = "https://hsja.test";

function makeRequest(
  path = "/api/example",
  method = "POST",
  headers: Record<string, string> = {},
) {
  return new NextRequest(new URL(path, APP_ORIGIN), { method, headers });
}

describe("API request perimeter", () => {
  it("rejects browser mutations marked as cross-site", async () => {
    const response = proxy(makeRequest("/api/example", "POST", {
      "sec-fetch-site": "cross-site",
      origin: APP_ORIGIN,
      "content-type": "application/json",
      "content-length": "2",
    }));

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({
      success: false,
      message: "Cross-site request rejected.",
    });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it.each(["http://hsja.test", "https://hsja.test:444"])(
    "rejects a mutation from a different full origin: %s",
    (origin) => {
      const response = proxy(makeRequest("/api/example", "POST", {
        origin,
        "content-type": "application/json",
        "content-length": "2",
      }));
      expect(response.status).toBe(403);
    },
  );

  it("rejects malformed Origin headers", () => {
    const response = proxy(makeRequest("/api/example", "POST", {
      origin: "not a valid origin",
      "content-type": "application/json",
      "content-length": "2",
    }));
    expect(response.status).toBe(403);
  });

  it.each(["-1", "1.5", "1e3", "not-a-number"])(
    "rejects malformed Content-Length values: %s",
    (contentLength) => {
      const response = proxy(makeRequest("/api/example", "POST", {
        "content-length": contentLength,
        "content-type": "application/json",
      }));
      expect(response.status).toBe(400);
    },
  );

  it("rejects JSON request bodies larger than 1 MiB", () => {
    const response = proxy(makeRequest("/api/example", "POST", {
      "content-length": String(1_048_577),
      "content-type": "application/json",
    }));
    expect(response.status).toBe(413);
  });

  it.each([
    "/api/student/documents",
    "/api/admin/media",
    "/api/admin/legal",
    "/api/applications/resume",
  ])("allows the declared document-upload limit on %s", (path) => {
    const response = proxy(makeRequest(path, "POST", {
      "content-length": "6000000",
      "content-type": "multipart/form-data; boundary=hsja-test",
      origin: APP_ORIGIN,
    }));
    expect(response.status).toBe(200);
  });

  it("rejects document uploads above the 6 MB perimeter limit", () => {
    const response = proxy(makeRequest("/api/student/documents", "POST", {
      "content-length": "6000001",
      "content-type": "multipart/form-data; boundary=hsja-test",
      origin: APP_ORIGIN,
    }));
    expect(response.status).toBe(413);
  });

  it("rejects unsupported content types when a mutation declares a body", () => {
    const response = proxy(makeRequest("/api/example", "POST", {
      "content-length": "12",
      "content-type": "text/plain",
      origin: APP_ORIGIN,
    }));
    expect(response.status).toBe(415);
  });

  it("does not allow multipart bodies on ordinary JSON API routes", () => {
    const response = proxy(makeRequest("/api/example", "POST", {
      "content-length": "12",
      "content-type": "multipart/form-data; boundary=hsja-test",
      origin: APP_ORIGIN,
    }));
    expect(response.status).toBe(415);
  });

  it("allows same-origin JSON mutations and marks API responses no-store", () => {
    const response = proxy(makeRequest("/api/example", "POST", {
      origin: APP_ORIGIN,
      "sec-fetch-site": "same-origin",
      "content-length": "2",
      "content-type": "application/json; charset=utf-8",
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store, max-age=0");
    expect(response.headers.get("pragma")).toBe("no-cache");
  });

  it("marks API read responses as non-cacheable", () => {
    const response = proxy(makeRequest("/api/private-records", "GET"));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store, max-age=0");
    expect(response.headers.get("pragma")).toBe("no-cache");
  });

  it("leaves Neon Auth protocol routes outside the generic API perimeter", () => {
    const response = proxy(makeRequest("/api/auth/sign-in/email", "POST", {
      "sec-fetch-site": "cross-site",
      "content-type": "text/plain",
      "content-length": "12",
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBeNull();
  });

  it("does not change non-API page requests", () => {
    const response = proxy(makeRequest("/auth/admin", "GET"));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBeNull();
  });
});

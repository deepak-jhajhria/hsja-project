import { afterEach, describe, expect, it, vi } from "vitest";
import { submitJsonForm } from "../submit-json-form";

afterEach(() => vi.unstubAllGlobals());

describe("submitJsonForm", () => {
  it("preserves the endpoint and JSON payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: true }), {
      status: 201, headers: { "Content-Type": "application/json" },
    }));
    vi.stubGlobal("fetch", fetchMock);
    const payload = { name: "HSJA Centre", code: "HSJA-001" };

    await expect(submitJsonForm("/api/branches", payload, "Create failed.")).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith("/api/branches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  });

  it("reads either supported API error field", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "Batch code already exists." }), {
      status: 409, headers: { "Content-Type": "application/json" },
    })));
    await expect(submitJsonForm("/api/batches", {}, "Batch creation failed.")).rejects.toThrow("Batch code already exists.");
  });

  it("handles malformed successful JSON responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>not json</html>", { status: 200 })));
    await expect(submitJsonForm("/api/staff", {}, "Staff creation failed."))
      .rejects.toThrow("The server returned an invalid response. Please try again.");
  });

  it("returns a useful message for network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(submitJsonForm("/api/staff", {}, "Staff creation failed."))
      .rejects.toThrow("Unable to reach the server. Check your connection and try again.");
  });
});

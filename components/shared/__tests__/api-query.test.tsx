import type { PropsWithChildren } from "react";
import { createElement } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiQueryError, useApiQuery } from "@/hooks/use-api-query";

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return function Wrapper({ children }: PropsWithChildren) {
    return createElement(QueryClientProvider, { client, children });
  };
}

describe("shared useApiQuery", () => {
  it("returns typed JSON data and sends a cancellable no-store request", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ count: 4 }),
    } as Response);

    const { result } = renderHook(
      () => useApiQuery<{ count: number }>(["test", "summary"], "/api/test"),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual({ count: 4 });
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/test",
      expect.objectContaining({
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it("preserves API error messages and HTTP status codes", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ error: "Access denied." }),
    } as Response);

    const { result } = renderHook(
      () => useApiQuery<{ count: number }>(["test", "forbidden"], "/api/forbidden"),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBeInstanceOf(ApiQueryError);
    expect(result.current.error?.message).toBe("Access denied.");
    expect((result.current.error as ApiQueryError).status).toBe(403);
  });

  it("aborts the underlying fetch when the last query observer unmounts", async () => {
    let requestSignal: AbortSignal | undefined;
    vi.spyOn(globalThis, "fetch").mockImplementation(
      (_input: RequestInfo | URL, init?: RequestInit) => {
        requestSignal = init?.signal as AbortSignal;
        return new Promise<Response>((_resolve, reject) => {
          requestSignal?.addEventListener(
            "abort",
            () => reject(new DOMException("The request was aborted.", "AbortError")),
            { once: true },
          );
        });
      },
    );

    const { unmount } = renderHook(
      () => useApiQuery<{ count: number }>(["test", "cancel"], "/api/slow"),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(requestSignal).toBeDefined());
    unmount();
    await waitFor(() => expect(requestSignal?.aborted).toBe(true));
  });
});

"use client";

import { useQuery, type UseQueryResult } from "@tanstack/react-query";

export type ApiQueryOptions = {
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number | false;
};

export class ApiQueryError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiQueryError";
  }
}

export function useApiQuery<TData>(
  queryKey: readonly unknown[],
  url: string,
  options: ApiQueryOptions = {},
): UseQueryResult<TData, Error> {
  return useQuery<TData, Error>({
    queryKey,
    enabled: options.enabled ?? true,
    staleTime: options.staleTime,
    refetchInterval: options.refetchInterval,
    queryFn: async ({ signal }) => {
      const response = await fetch(url, {
        signal,
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Unable to load data. Please try again.";
        throw new ApiQueryError(message, response.status);
      }
      return payload as TData;
    },
  });
}

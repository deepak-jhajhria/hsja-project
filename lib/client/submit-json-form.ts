export type ApiErrorPayload = { message?: unknown; error?: unknown };

function getApiMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as ApiErrorPayload;
  for (const value of [record.message, record.error]) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

/** Submit an existing JSON API contract without reshaping its payload. */
export async function submitJsonForm(url: string, payload: unknown, fallbackMessage: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Unable to reach the server. Check your connection and try again.");
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch {
    throw new Error(response.ok
      ? "The server returned an invalid response. Please try again."
      : fallbackMessage);
  }

  if (!response.ok) throw new Error(getApiMessage(result) || fallbackMessage);
}

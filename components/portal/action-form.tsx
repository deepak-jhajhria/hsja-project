"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@/components/ui";

export function ActionForm({
  endpoint,
  children,
  label = "Save",
  method = "POST",
  className = "hsja-card hsja-form space-y-4 p-4 sm:p-5",
}: {
  endpoint: string;
  children: ReactNode;
  label?: string;
  method?: "POST" | "PATCH";
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [succeeded, setSucceeded] = useState(false);
  const router = useRouter();
  const requestId = useRef<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSucceeded(false);
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      if (!requestId.current) requestId.current = crypto.randomUUID();
      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, requestId: requestId.current }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || result.error || "Unable to save.");
      requestId.current = null;
      setMessage(result.message || "Saved successfully.");
      setSucceeded(true);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={className} onSubmit={submit}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : label}
        </Button>
        {message ? (
          <Alert role="status" variant={succeeded ? "success" : "destructive"} className="min-w-0 flex-1">
            {message}
          </Alert>
        ) : null}
      </div>
    </form>
  );
}

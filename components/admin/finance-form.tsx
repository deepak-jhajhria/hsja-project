"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Checkbox, FormField } from "@/components/ui";

export function FinanceForm({
  action,
  children,
  label,
  endpoint = "/api/admin/finance",
}: {
  action: string;
  children: ReactNode;
  label: string;
  endpoint?: string;
}) {
  const router = useRouter();
  const confirmId = useId();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, action }),
      });
      const result = await response.json();
      setMessage(response.ok
        ? result.message || `Saved${typeof result.count === "number" ? ` (${result.count})` : ""}.`
        : result.message || "Request not confirmed.");
      if (response.ok) form.reset();
      router.refresh();
    } catch {
      setMessage("Request not confirmed. Refresh history before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        {children}
        <FormField id={confirmId} label="I confirm this reviewed request">
          <Checkbox id={confirmId} name="confirm" value="yes" required />
        </FormField>
        <Button type="submit" disabled={busy}>
          {busy ? "Processing…" : label}
        </Button>
      </fieldset>
      {message && <Alert role="status" variant="default">{message}</Alert>}
    </form>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Button, FormField, Input } from "@/components/ui";

export function CheckInForm() {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = window.location.hash.slice(1);
    if (input.current && /^[a-f0-9]{48}$/.test(token)) input.current.value = token;
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/student/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: input.current?.value || "" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Check-in failed.");
      setMessage(result.message || "Attendance recorded.");
      if (input.current) input.current.value = "";
      window.history.replaceState(null, "", window.location.pathname);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Check-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
      <FormField id="check-in-token" label="Teacher check-in token"><Input ref={input} id="check-in-token" name="token" pattern="[a-f0-9]{48}" maxLength={48} required autoComplete="off" /></FormField>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Checking…" : "Confirm attendance"}</Button>
        {message ? <Alert role="status" className="flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, FormField, Input } from "@/components/ui";

type Result = {
  name: string;
  studentNumber: string;
  centres: string[];
  courses: string[];
};

export function IdentityCheck() {
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (input.current) input.current.value = window.location.hash.slice(1);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    setMessage("");
    try {
      const response = await fetch("/api/identity-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: input.current?.value || "" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Verification failed.");
      setResult(data);
      window.history.replaceState(null, "", window.location.pathname);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Verification failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <form className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
        <FormField id="identity-reference" label="Internal identity reference" description="Enter the reference printed on the student's HSJA identity record.">
          <Input ref={input} id="identity-reference" name="identityReference" required maxLength={36} autoComplete="off" />
        </FormField>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy}>{busy ? "Verifying…" : "Verify student"}</Button>
          {message ? <Alert role="alert" variant="destructive" className="min-w-0 flex-1">{message}</Alert> : null}
        </div>
      </form>

      {result ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-primary">Active student record</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="break-words font-semibold text-foreground">{result.name} · {result.studentNumber}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">Centres</p>
                <p className="mt-1 break-words text-sm">{result.centres.join(", ") || "—"}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">Courses</p>
                <p className="mt-1 break-words text-sm">{result.courses.join(", ") || "—"}</p>
              </div>
            </div>
            <Alert variant="warning">Compare this record with the card holder. A QR code alone is not proof of identity.</Alert>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

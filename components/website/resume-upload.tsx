"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Checkbox, FormField, Input } from "@/components/ui";

export function ResumeUpload() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/applications/resume", { method: "POST", body: new FormData(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Upload failed.");
      setMessage(result.message);
      form.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
      <FormField id="resume-reference" label="Job application reference"><Input id="resume-reference" name="reference" required maxLength={25} autoComplete="off" /></FormField>
      <FormField id="resume-secret" label="Private tracking code"><Input id="resume-secret" name="secret" type="password" required minLength={64} maxLength={64} autoComplete="off" /></FormField>
      <FormField id="resume-file" label="Resume PDF (maximum 100 KB)"><Input id="resume-file" name="file" type="file" accept="application/pdf" required /></FormField>
      <label className="flex items-start gap-2.5 text-sm leading-relaxed"><Checkbox name="consent" value="yes" required className="mt-0.5" /><span>I consent to authorised HSJA recruitment staff reviewing this resume. Do not include government IDs, bank details or other unnecessary sensitive information.</span></label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Uploading…" : "Upload resume"}</Button>
        {message ? <Alert role="status" className="flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { RecruitmentSettings } from "@/lib/recruitment-settings";
import { Alert, Button, Checkbox, FormField, Input, Textarea } from "@/components/ui";

export function RecruitmentSettingsForm({ settings }: { settings: RecruitmentSettings }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setSuccess(false);
    const data = new FormData(event.currentTarget);
    const payload = {
      applicationStartDate: String(data.get("applicationStartDate") || ""),
      applicationEndDate: String(data.get("applicationEndDate") || ""),
      interviewStartDate: String(data.get("interviewStartDate") || ""),
      interviewEndDate: String(data.get("interviewEndDate") || ""),
      salaryNote: String(data.get("salaryNote") || ""),
      enabled: data.get("enabled") === "on",
    };

    try {
      const response = await fetch("/api/admin/recruitment/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save settings.");
      setMessage(result.message || "Saved.");
      setSuccess(true);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save settings.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <header className="space-y-1">
        <h2 className="text-lg font-bold tracking-tight">Application schedule</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Dates are interpreted in India Standard Time. The server enforces the opening and closing dates; hiding the form alone is not the security control.</p>
      </header>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <FormField id="applicationStartDate" label="Application start date *"><Input id="applicationStartDate" name="applicationStartDate" type="date" defaultValue={settings.applicationStartDate} required /></FormField>
        <FormField id="applicationEndDate" label="Application closing date *"><Input id="applicationEndDate" name="applicationEndDate" type="date" defaultValue={settings.applicationEndDate} required /></FormField>
        <FormField id="interviewStartDate" label="Tentative interview start *"><Input id="interviewStartDate" name="interviewStartDate" type="date" defaultValue={settings.interviewStartDate} required /></FormField>
        <FormField id="interviewEndDate" label="Tentative interview end *"><Input id="interviewEndDate" name="interviewEndDate" type="date" defaultValue={settings.interviewEndDate} required /></FormField>
      </div>
      <Alert variant="warning">
        <strong>Age eligibility: 18–50 years</strong>
        <p className="mt-1 text-xs">Age is calculated on the application closing date. The cutoff date follows the closing date automatically. For the current schedule the cutoff is {settings.ageCutoffDate}.</p>
      </Alert>
      <FormField id="salaryNote" label="Salary / remuneration notice *" description="Do not enter an invented salary amount. Add only the approved post-wise remuneration information.">
        <Textarea id="salaryNote" name="salaryNote" rows={3} maxLength={600} minLength={10} defaultValue={settings.salaryNote} required />
      </FormField>
      <label className="flex min-w-0 items-start gap-3 rounded-xl border border-border p-3.5">
        <Checkbox name="enabled" value="on" defaultChecked={settings.enabled} className="mt-0.5" />
        <span className="min-w-0"><strong className="block text-sm">Recruitment schedule enabled</strong><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">Uncheck to pause public applications. The separate production launch approval and environment flags must still be enabled.</span></span>
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Saving…" : "Save recruitment settings"}</Button>
        {message ? <Alert variant={success ? "success" : "destructive"} role={success ? "status" : "alert"} className="sm:flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}

"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Checkbox, FormField, Input, Textarea } from "@/components/ui";

type Candidate = {
  reference: string;
  name: string;
  phone: string;
  email: string | null;
  status: string;
  preferences: string[];
  createdAt: string;
};

export function RecruitmentInterviewBatchForm({
  candidates,
  interviewStartDate,
  interviewEndDate,
}: {
  candidates: Candidate[];
  interviewStartDate: string;
  interviewEndDate: string;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [summary, setSummary] = useState("");
  const router = useRouter();

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return candidates.filter((candidate) =>
      !query || (candidate.reference + " " + candidate.name + " " + candidate.phone + " " + (candidate.email || "") + " " + candidate.preferences.join(" "))
        .toLowerCase().includes(query)
    );
  }, [candidates, search]);

  function toggle(reference: string) {
    setSelected((current) => current.includes(reference)
      ? current.filter((item) => item !== reference)
      : [...current, reference]);
  }

  function selectVisible() {
    setSelected((current) => Array.from(new Set([...current, ...visible.map((candidate) => candidate.reference)])));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const references = Array.from(new Set([
      ...selected,
      ...manual.split(/[\\s,;]+/).map((item) => item.trim().toUpperCase()).filter(Boolean),
    ]));
    if (!references.length) {
      setMessage("Select candidates or paste their registration numbers.");
      return;
    }
    if (references.length > 100) {
      setMessage("One batch can contain up to 100 candidates.");
      return;
    }

    setBusy(true);
    setMessage("");
    setSummary("");
    try {
      const response = await fetch("/api/admin/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          references,
          interviewAt: String(data.get("interviewAt") || ""),
          venue: String(data.get("venue") || ""),
          channels: data.getAll("channels").map(String),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to schedule interviews.");
      setSummary(result.message || "Interview batch scheduled.");
      setSelected([]);
      setManual("");
      router.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Unable to schedule interviews.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2 className="text-lg font-bold tracking-tight">Create interview batch</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">Select shortlisted candidates or paste registration numbers. One date and venue will apply to everyone selected.</p>
        </div>
        <strong className="rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary">{selected.length} selected</strong>
      </header>

      <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <FormField id="interview-candidate-search" label="Search candidates">
          <Input id="interview-candidate-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Registration number, name, mobile" />
        </FormField>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={selectVisible}>Select visible</Button>
          <Button type="button" variant="outline" onClick={() => setSelected([])}>Clear</Button>
        </div>
      </div>

      <div className="max-h-[420px] min-w-0 space-y-2 overflow-y-auto rounded-xl border border-border p-2">
        {visible.map((candidate) => (
          <label key={candidate.reference} className="flex min-w-0 cursor-pointer items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/40">
            <Checkbox checked={selected.includes(candidate.reference)} onCheckedChange={() => toggle(candidate.reference)} className="mt-1" />
            <span className="min-w-0 flex-1">
              <strong className="block break-all text-sm">{candidate.reference}</strong>
              <span className="mt-0.5 block text-sm font-medium">{candidate.name}</span>
              <span className="mt-0.5 block break-words text-xs text-muted-foreground">{candidate.status.replaceAll("_", " ")} · {candidate.phone} · {candidate.email || "No email"}</span>
              <span className="mt-1 block text-xs text-muted-foreground">Preferences: {candidate.preferences.join(" → ") || "Legacy application"}</span>
            </span>
          </label>
        ))}
        {!visible.length ? <p className="p-4 text-sm text-muted-foreground">No candidates match this search.</p> : null}
      </div>

      <FormField id="interview-manual-references" label="Or paste registration numbers (one per line or comma-separated)">
        <Textarea id="interview-manual-references" value={manual} onChange={(event) => setManual(event.target.value)} rows={3} placeholder="HSJA-JOB-0123456789ABCDEF" />
      </FormField>

      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <FormField id="interview-at" label="Interview date & time (India Standard Time) *" description={"Allowed schedule: " + interviewStartDate + " to " + interviewEndDate + " (IST)."}>
          <Input id="interview-at" name="interviewAt" type="datetime-local" min={interviewStartDate + "T00:00"} max={interviewEndDate + "T23:59"} required />
        </FormField>
        <FormField id="interview-venue" label="Interview venue *">
          <Input id="interview-venue" name="venue" required minLength={3} maxLength={300} placeholder="HSJA Office, Hisar, Haryana" />
        </FormField>
      </div>

      <fieldset className="grid gap-2 rounded-xl border border-border p-3.5">
        <legend className="px-1 text-sm font-semibold">Interview notifications</legend>
        <label className="flex items-start gap-2.5 text-sm">
          <Checkbox name="channels" value="EMAIL" defaultChecked className="mt-0.5" />
          <span>Send Email using the no-cost Resend tier (100/day, 3,000/month)</span>
        </label>
        <p className="text-xs leading-relaxed text-muted-foreground">The candidate tracking page is updated automatically for every selected applicant. Email is queued and rate-limited to the free provider allowance. Automatic SMS and WhatsApp are intentionally disabled because those business messaging channels are chargeable; use the manual Call / WhatsApp contact links in the application inbox if needed.</p>
      </fieldset>

      {message ? <Alert variant="destructive" role="alert">{message}</Alert> : null}
      {summary ? <Alert variant="success" role="status">{summary}</Alert> : null}
      <div>
        <Button type="submit" disabled={busy || (!selected.length && !manual.trim())}>{busy ? "Scheduling & sending…" : "Approve candidates & send interview calls"}</Button>
      </div>
    </form>
  );
}

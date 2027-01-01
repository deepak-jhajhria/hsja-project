"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { downloadJobApplication } from "./job-application-form";
import { Alert, Button, Checkbox, FormField, Input, SelectField, Textarea } from "@/components/ui";

type MissingDocument = { key: string; category: "IDENTITY" | "PHOTO" | "EDUCATION" | "SIGNATURE"; label: string };
type TrackedJob = { reference: string; secret: string; missingDocuments: MissingDocument[] };

export function ApplicationForm({ kind, targets }: {
  kind: "ADMISSION" | "JOB" | "VOLUNTEER";
  targets: { id: string; label: string }[];
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState<{ reference: string; secret: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, action: "submit", kind }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setReceipt(result);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Unable to submit.");
    } finally {
      setBusy(false);
    }
  }

  if (receipt) {
    return (
      <section className="grid gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm" role="status">
        <h2 className="text-xl font-bold text-primary">Application received</h2>
        <p className="text-sm text-muted-foreground">Save both values now. The tracking code is private and cannot be recovered from this page.</p>
        <p className="break-all"><strong>Reference:</strong> {receipt.reference}</p>
        <p className="break-all"><strong>Tracking code:</strong> {receipt.secret}</p>
        <p className="text-sm">Submission does not guarantee selection, enrolment or employment.</p>
        {kind === "JOB" ? <Link className="font-semibold underline underline-offset-2" href="/career/resume">Submit optional resume (if enabled)</Link> : null}
      </section>
    );
  }

  if (kind !== "VOLUNTEER" && !targets.length) return <Alert variant="warning">No applications are currently available.</Alert>;

  return (
    <form onSubmit={submit} className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
      {kind !== "VOLUNTEER" ? (
        <SelectField id="application-target" name="targetId" label="Opportunity *" required defaultValue={targets[0]?.id} options={targets.map((target) => ({ value: target.id, label: target.label }))} />
      ) : null}
      <FormField id="application-name" label="Full name"><Input id="application-name" name="name" required maxLength={100} /></FormField>
      <FormField id="application-phone" label="Mobile"><Input id="application-phone" name="phone" type="tel" required maxLength={14} /></FormField>
      <FormField id="application-email" label="Email (optional)"><Input id="application-email" name="email" type="email" maxLength={254} /></FormField>
      <FormField id="application-qualification" label="Qualification"><Input id="application-qualification" name="qualification" maxLength={150} /></FormField>
      <FormField id="application-statement" label="Statement of interest"><Textarea id="application-statement" name="statement" minLength={10} maxLength={3000} required rows={4} /></FormField>
      <div hidden aria-hidden="true"><Input type="hidden" name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="flex items-start gap-2.5 text-sm leading-relaxed">
        <Checkbox name="consent" value="yes" required className="mt-0.5" />
        <span>I consent to HSJA processing these details and contacting me about this application. Do not include identity documents or sensitive information in this form.</span>
      </label>
      <Button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit application"}</Button>
      {message ? <Alert variant="destructive" role="alert">{message}</Alert> : null}
    </form>
  );
}

export function ApplicationTracker() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [job, setJob] = useState<TrackedJob | null>(null);

  async function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setJob(null);
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, action: "track" }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message);
        return;
      }
      if (result.kind === "JOB") {
        setJob({
          reference: String(data.reference),
          secret: String(data.secret),
          missingDocuments: Array.isArray(result.missingDocuments) ? result.missingDocuments : [],
        });
      }
      const interview = result.interview
        ? " Interview (IST): " + new Date(result.interview.at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + "; venue: " + result.interview.venue + ". Bring your printed application PDF, original Aadhaar card and all original educational certificates for in-person verification."
        : "";
      setMessage("Status: " + result.status.replaceAll("_", " ") + "." + interview + " This status does not guarantee enrolment, placement or employment.");
    } catch {
      setMessage("Unable to check status.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadMissing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!job || uploadBusy) return;
    setUploadBusy(true);
    setMessage("");
    try {
      const data = new FormData(event.currentTarget);
      for (const doc of job.missingDocuments) {
        const file = data.get(doc.key);
        if (!(file instanceof File) || !file.size) throw new Error("Select " + doc.label + ".");
        if (file.size > 100 * 1024) throw new Error(doc.label + " must be no larger than 100 KB.");
        const body = new FormData();
        body.set("reference", job.reference);
        body.set("secret", job.secret);
        body.set("documentKey", doc.key);
        body.set("category", doc.category);
        body.set("label", doc.label);
        body.set("file", file);
        const response = await fetch("/api/applications/documents", { method: "POST", body, cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to upload " + doc.label + ".");
      }
      setJob({ ...job, missingDocuments: [] });
      setMessage("Your mandatory Aadhaar and signature documents have been uploaded. You can now download the application PDF.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Unable to upload documents. Please retry.");
    } finally {
      setUploadBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={track} className="grid min-w-0 gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <FormField id="tracker-reference" label="Application reference"><Input id="tracker-reference" required name="reference" autoComplete="off" maxLength={25} /></FormField>
        <FormField id="tracker-secret" label="Private tracking code"><Input id="tracker-secret" required name="secret" type="password" autoComplete="off" maxLength={64} /></FormField>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy}>{busy ? "Checking…" : "Check status"}</Button>
          {job ? <Button type="button" variant="outline" disabled={busy || job.missingDocuments.length > 0} onClick={async () => {
            setBusy(true);
            try {
              await downloadJobApplication(job.reference, job.secret);
            } catch (cause) {
              setMessage(cause instanceof Error ? cause.message : "Download failed.");
            } finally {
              setBusy(false);
            }
          }}>Download application PDF</Button> : null}
        </div>
        {message ? <Alert role="status">{message}</Alert> : null}
      </form>

      {job && job.missingDocuments.length > 0 ? (
        <form onSubmit={uploadMissing} className="grid min-w-0 gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="font-bold">Complete mandatory document uploads</h2>
          <p className="text-sm text-muted-foreground">Upload the masked Aadhaar copy (first eight digits hidden) and candidate signature. Photo and education document scans are optional; bring original documents to interview.</p>
          {job.missingDocuments.map((document) => (
            <FormField key={document.key} id={"missing-" + document.key} label={document.label + " *"} description={document.category === "PHOTO" || document.category === "SIGNATURE" ? "JPG/PNG up to 100 KB" : "PDF/JPG/PNG up to 100 KB"}>
              <Input id={"missing-" + document.key} type="file" name={document.key} required accept={document.category === "PHOTO" ? "image/jpeg,.jpg,.jpeg" : document.category === "SIGNATURE" ? "image/jpeg,image/png,.jpg,.jpeg,.png" : ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"} />
            </FormField>
          ))}
          <Button type="submit" disabled={uploadBusy}>{uploadBusy ? "Uploading…" : "Upload missing documents"}</Button>
        </form>
      ) : null}
    </div>
  );
}

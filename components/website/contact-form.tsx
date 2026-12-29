"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { enquiryCategories } from "@/lib/enquiry-categories";
import { Alert, Button, Checkbox, FormField, Input, SelectField, Textarea } from "@/components/ui";

export function ContactForm({ initialSubject = "" }: { initialSubject?: string }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setResult("");
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, consent: data.consent === "on", sourcePage: window.location.pathname }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Submission failed");
      setResult(body.reference ? "Enquiry received. Reference: " + body.reference : body.message);
      form.reset();
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Submission failed");
    } finally {
      setBusy(false);
    }
  }

  const subject = initialSubject.toLowerCase();
  const category = subject.includes("admission") ? "ADMISSION"
    : subject.includes("course") ? "COURSE"
    : subject.includes("job") ? "JOB"
    : subject.includes("internship") ? "INTERNSHIP"
    : subject.includes("career") ? "CAREER"
    : subject.includes("volunteer") ? "VOLUNTEER"
    : subject.includes("join") ? "JOIN"
    : subject.includes("donation") ? "DONATION"
    : subject.includes("collab") ? "COLLABORATION"
    : "GENERAL";

  return (
    <form onSubmit={submit} className="grid min-w-0 gap-4">
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <FormField id="contact-name" label="Full name"><Input id="contact-name" name="name" required minLength={2} maxLength={100} autoComplete="name" /></FormField>
        <FormField id="contact-phone" label="Mobile number"><Input id="contact-phone" name="phone" type="tel" required maxLength={20} autoComplete="tel" /></FormField>
        <FormField id="contact-email" label="Email (optional)"><Input id="contact-email" name="email" type="email" maxLength={254} autoComplete="email" /></FormField>
        <FormField id="contact-qualification" label="Qualification"><Input id="contact-qualification" name="qualification" maxLength={150} /></FormField>
        <SelectField id="contact-category" name="category" label="Interested in" defaultValue={category} options={enquiryCategories.map((item) => ({ label: item, value: item }))} />
        <FormField id="contact-subject" label="Subject"><Input id="contact-subject" name="subject" required minLength={3} maxLength={160} defaultValue={initialSubject} /></FormField>
      </div>
      <FormField id="contact-message" label="Message"><Textarea id="contact-message" name="message" rows={5} required minLength={10} maxLength={3000} /></FormField>
      <label className="flex items-start gap-2.5 text-sm leading-relaxed"><Checkbox name="consent" value="on" required className="mt-0.5" /><span>I consent to being contacted about this enquiry. <Link className="font-semibold underline underline-offset-2" href="/privacy-policy">Privacy information</Link>.</span></label>
      <div hidden aria-hidden="true"><Input type="hidden" name="website" tabIndex={-1} autoComplete="off" /></div>
      <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Submitting…" : "Submit enquiry"}</Button>
      {result ? <Alert role="status">{result}</Alert> : null}
      <p className="text-xs leading-relaxed text-muted-foreground">Do not include passwords, payment details or sensitive documents.</p>
    </form>
  );
}

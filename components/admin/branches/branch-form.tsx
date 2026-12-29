"use client";

import { useRef, useState, type FormEvent } from "react";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input, SelectField } from "@/components/ui";
import { submitJsonForm } from "@/lib/client/submit-json-form";

const initialForm = {
  name: "", code: "", type: "TRAINING_CENTRE", address: "", city: "",
  district: "", state: "Haryana", postalCode: "", phone: "", email: "",
};

const branchTypes = [
  { value: "TRAINING_CENTRE", label: "Training Centre" },
  { value: "HEAD_OFFICE", label: "Head Office" },
];

export function BranchForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(initialForm);
  const submittingRef = useRef(false);

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);
    setMessage("");
    try {
      await submitJsonForm("/api/branches", form, "Centre creation failed.");
      setForm(initialForm);
      setOpen(false);
      window.location.reload();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (!submittingRef.current) setOpen(nextOpen);
    }}>
      <DialogTrigger render={<Button type="button" disabled={loading} onClick={() => setMessage("")}>Add training centre</Button>} />
      <DialogContent
        className="w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-2xl"
        showCloseButton={!loading}
      >
        <DialogHeader><DialogTitle>Create new training centre</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <FormField id="branch-name" label="Centre name *"><Input id="branch-name" required maxLength={150} value={form.name} onChange={(event) => updateField("name", event.target.value)} /></FormField>
          <FormField id="branch-code" label="Centre code *"><Input id="branch-code" required maxLength={30} value={form.code} onChange={(event) => updateField("code", event.target.value.toUpperCase())} placeholder="HSJA-HSR-001" /></FormField>
          <SelectField id="branch-type" name="type" label="Centre type" value={form.type} onValueChange={(value) => updateField("type", value || "TRAINING_CENTRE")} options={branchTypes} />
          <FormField id="branch-phone" label="Contact phone"><Input id="branch-phone" type="tel" maxLength={20} value={form.phone} onChange={(event) => updateField("phone", event.target.value)} /></FormField>
          <FormField id="branch-email" label="Email address"><Input id="branch-email" type="email" maxLength={254} value={form.email} onChange={(event) => updateField("email", event.target.value)} /></FormField>
          <FormField id="branch-address" label="Full address" className="sm:col-span-2"><Input id="branch-address" maxLength={250} value={form.address} onChange={(event) => updateField("address", event.target.value)} /></FormField>
          <FormField id="branch-city" label="City / village"><Input id="branch-city" maxLength={100} value={form.city} onChange={(event) => updateField("city", event.target.value)} /></FormField>
          <FormField id="branch-district" label="District"><Input id="branch-district" maxLength={100} value={form.district} onChange={(event) => updateField("district", event.target.value)} /></FormField>
          <FormField id="branch-state" label="State"><Input id="branch-state" maxLength={100} value={form.state} onChange={(event) => updateField("state", event.target.value)} /></FormField>
          <FormField id="branch-postal" label="PIN code"><Input id="branch-postal" inputMode="numeric" maxLength={10} value={form.postalCode} onChange={(event) => updateField("postalCode", event.target.value)} /></FormField>
          {message ? <div className="sm:col-span-2"><Alert variant="destructive" role="alert">{message}</Alert></div> : null}
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Saving…" : "Save training centre"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

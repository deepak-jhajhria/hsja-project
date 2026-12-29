"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input, SelectField } from "@/components/ui";

type Branch = {
  id: string;
  name: string;
  code: string;
  type: "HEAD_OFFICE" | "TRAINING_CENTRE";
  status: "ACTIVE" | "INACTIVE";
  address: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  postalCode: string | null;
  phone: string | null;
  email: string | null;
};

const typeOptions = [
  { value: "TRAINING_CENTRE", label: "Training Centre" },
  { value: "HEAD_OFFICE", label: "Head Office" },
];
const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

export function EditBranchForm({ branch }: { branch: Branch }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: branch.name,
    code: branch.code,
    type: branch.type,
    address: branch.address || "",
    city: branch.city || "",
    district: branch.district || "",
    state: branch.state || "",
    postalCode: branch.postalCode || "",
    phone: branch.phone || "",
    email: branch.email || "",
    status: branch.status,
  });

  function resetForm() {
    setForm({
      name: branch.name,
      code: branch.code,
      type: branch.type,
      address: branch.address || "",
      city: branch.city || "",
      district: branch.district || "",
      state: branch.state || "",
      postalCode: branch.postalCode || "",
      phone: branch.phone || "",
      email: branch.email || "",
      status: branch.status,
    });
    setMessage("");
  }

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/branches/" + branch.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Update failed.");
      setOpen(false);
      window.location.reload();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" size="sm" variant="outline" onClick={resetForm}>Edit</Button>} />
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader><DialogTitle>Edit training centre</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <FormField id="edit-branch-name" label="Centre name *"><Input id="edit-branch-name" value={form.name} onChange={(event) => updateField("name", event.target.value)} required /></FormField>
          <FormField id="edit-branch-code" label="Centre code *"><Input id="edit-branch-code" value={form.code} onChange={(event) => updateField("code", event.target.value.toUpperCase())} required /></FormField>
          <SelectField id="edit-branch-type" name="type" label="Centre type" value={form.type} onValueChange={(value) => updateField("type", value || "TRAINING_CENTRE")} options={typeOptions} />
          <SelectField id="edit-branch-status" name="status" label="Centre status" value={form.status} onValueChange={(value) => setForm({ ...form, status: (value || "ACTIVE") as Branch["status"] })} options={statusOptions} />
          <FormField id="edit-branch-phone" label="Phone"><Input id="edit-branch-phone" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} /></FormField>
          <FormField id="edit-branch-email" label="Email"><Input id="edit-branch-email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} /></FormField>
          <FormField id="edit-branch-address" label="Full address" className="sm:col-span-2"><Input id="edit-branch-address" value={form.address} onChange={(event) => updateField("address", event.target.value)} /></FormField>
          <FormField id="edit-branch-city" label="City / village"><Input id="edit-branch-city" value={form.city} onChange={(event) => updateField("city", event.target.value)} /></FormField>
          <FormField id="edit-branch-district" label="District"><Input id="edit-branch-district" value={form.district} onChange={(event) => updateField("district", event.target.value)} /></FormField>
          <FormField id="edit-branch-state" label="State"><Input id="edit-branch-state" value={form.state} onChange={(event) => updateField("state", event.target.value)} /></FormField>
          <FormField id="edit-branch-postal" label="PIN code"><Input id="edit-branch-postal" value={form.postalCode} onChange={(event) => updateField("postalCode", event.target.value)} /></FormField>
          {message ? <div className="sm:col-span-2"><Alert variant="destructive" role="alert">{message}</Alert></div> : null}
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Updating…" : "Update centre"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

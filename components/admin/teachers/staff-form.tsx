"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input, SelectField } from "@/components/ui";

type Branch = { id: string; name: string; code: string };
const roles = [
  { value: "TEACHER", label: "Teacher" },
  { value: "BRANCH_ADMIN", label: "Branch Admin" },
  { value: "STAFF", label: "Staff" },
];

const initialForm = { name: "", email: "", phone: "", branchId: "", role: "TEACHER" as "TEACHER" | "BRANCH_ADMIN" | "STAFF" };

export function StaffForm({ branches }: { branches: Branch[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(initialForm);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to add staff.");
      setOpen(false);
      setForm(initialForm);
      router.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" onClick={() => setMessage("")}>Add staff</Button>} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Add new staff</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
          <FormField id="new-staff-name" label="Full name"><Input id="new-staff-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></FormField>
          <FormField id="new-staff-email" label="Email address"><Input id="new-staff-email" required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></FormField>
          <FormField id="new-staff-phone" label="Phone number"><Input id="new-staff-phone" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></FormField>
          <SelectField id="new-staff-branch" name="branchId" label="Training centre" value={form.branchId} onValueChange={(value) => setForm({ ...form, branchId: value || "" })} required options={branches.map((branch) => ({ value: branch.id, label: branch.name + " (" + branch.code + ")" }))} />
          <SelectField id="new-staff-role" name="role" label="Role" value={form.role} onValueChange={(value) => setForm({ ...form, role: (value || "TEACHER") as typeof form.role })} options={roles} />
          {message ? <Alert variant="destructive" role="alert">{message}</Alert> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading || branches.length === 0}>{loading ? "Saving…" : "Add staff"}</Button>
          </DialogFooter>
          {branches.length === 0 ? <Alert variant="warning">No training centres are available. Create a centre before adding staff.</Alert> : null}
        </form>
      </DialogContent>
    </Dialog>
  );
}

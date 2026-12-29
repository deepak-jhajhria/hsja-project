"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input, SelectField } from "@/components/ui";
import { submitJsonForm } from "@/lib/client/submit-json-form";

type Branch = { id: string; name: string; code: string };
const roles = [
  { value: "TEACHER", label: "Teacher" },
  { value: "BRANCH_ADMIN", label: "Branch Admin" },
  { value: "STAFF", label: "Staff" },
];
const initialForm = {
  name: "", email: "", phone: "", branchId: "",
  role: "TEACHER" as "TEACHER" | "BRANCH_ADMIN" | "STAFF",
};

export function StaffForm({ branches }: { branches: Branch[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(initialForm);
  const submittingRef = useRef(false);

  function updateField<K extends keyof typeof initialForm>(field: K, value: (typeof initialForm)[K]) {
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
      await submitJsonForm("/api/staff", form, "Failed to add staff.");
      setOpen(false);
      setForm(initialForm);
      router.refresh();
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
      <DialogTrigger render={<Button type="button" disabled={loading} onClick={() => setMessage("")}>Add staff</Button>} />
      <DialogContent
        className="w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-w-2xl"
        showCloseButton={!loading}
      >
        <DialogHeader><DialogTitle>Add new staff</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <FormField id="new-staff-name" label="Full name" className="min-w-0"><Input id="new-staff-name" required maxLength={150} value={form.name} onChange={(event) => updateField("name", event.target.value)} /></FormField>
          <FormField id="new-staff-email" label="Email address" className="min-w-0"><Input id="new-staff-email" required type="email" maxLength={254} value={form.email} onChange={(event) => updateField("email", event.target.value)} /></FormField>
          <FormField id="new-staff-phone" label="Phone number" className="min-w-0"><Input id="new-staff-phone" type="tel" maxLength={20} value={form.phone} onChange={(event) => updateField("phone", event.target.value)} /></FormField>
          <SelectField className="min-w-0" id="new-staff-branch" name="branchId" label="Training centre" value={form.branchId} onValueChange={(value) => updateField("branchId", value || "")} required options={branches.map((branch) => ({ value: branch.id, label: branch.name + " (" + branch.code + ")" }))} />
          <SelectField className="min-w-0" id="new-staff-role" name="role" label="Role" value={form.role} onValueChange={(value) => updateField("role", (value || "TEACHER") as typeof initialForm.role)} options={roles} />
          {message ? <div className="sm:col-span-2"><Alert variant="destructive" role="alert">{message}</Alert></div> : null}
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading || branches.length === 0}>{loading ? "Saving…" : "Add staff"}</Button>
          </DialogFooter>
          {branches.length === 0 ? <div className="sm:col-span-2"><Alert variant="warning" role="status">No training centres are available. Create a centre before adding staff.</Alert></div> : null}
        </form>
      </DialogContent>
    </Dialog>
  );
}

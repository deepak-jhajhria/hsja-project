"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, SelectField, Textarea } from "@/components/ui";

type Admission = {
  id: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "DROPPED";
  remarks: string | null;
};

const statusOptions = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "COMPLETED", label: "Completed" },
  { value: "DROPPED", label: "Dropped" },
];

export function EditAdmissionForm({ admission }: { admission: Admission }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ status: admission.status, remarks: admission.remarks || "" });

  function resetForm() {
    setForm({ status: admission.status, remarks: admission.remarks || "" });
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/admissions/" + admission.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Admission update failed.");
      setIsOpen(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger render={<Button type="button" size="sm" variant="outline" onClick={resetForm}>Edit</Button>} />
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Edit admission</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <SelectField id="admission-status" name="status" label="Admission status" value={form.status} onValueChange={(value) => setForm({ ...form, status: (value || "PENDING") as Admission["status"] })} options={statusOptions} />
          <div className="grid gap-1.5">
            <label htmlFor="admission-remarks" className="text-sm font-semibold">Remarks</label>
            <Textarea id="admission-remarks" value={form.remarks} onChange={(event) => setForm({ ...form, remarks: event.target.value })} rows={3} maxLength={1000} placeholder="Enter remarks…" />
          </div>
          {error ? <Alert variant="destructive" role="alert">{error}</Alert> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Updating…" : "Update admission"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

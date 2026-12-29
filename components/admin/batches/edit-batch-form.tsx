"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input, SelectField } from "@/components/ui";

type BatchStatus = "UPCOMING" | "RUNNING" | "COMPLETED" | "CANCELLED";
type Batch = { id: string; name: string; code: string; startDate: string; endDate: string | null; capacity: number | null; status: BatchStatus };

const statusOptions = [
  { value: "UPCOMING", label: "Upcoming" },
  { value: "RUNNING", label: "Running" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function EditBatchForm({ batch }: { batch: Batch }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: batch.name,
    code: batch.code,
    startDate: batch.startDate,
    endDate: batch.endDate || "",
    capacity: batch.capacity?.toString() || "",
    status: batch.status,
  });

  function resetForm() {
    setForm({
      name: batch.name,
      code: batch.code,
      startDate: batch.startDate,
      endDate: batch.endDate || "",
      capacity: batch.capacity?.toString() || "",
      status: batch.status,
    });
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (form.endDate && form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/batches/" + batch.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, endDate: form.endDate || null, capacity: form.capacity ? Number(form.capacity) : null }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Batch update failed.");
      setOpen(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" size="sm" variant="outline" onClick={resetForm}>Edit</Button>} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Edit batch</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <FormField id="edit-batch-name" label="Batch name *"><Input id="edit-batch-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></FormField>
          <FormField id="edit-batch-code" label="Batch code *"><Input id="edit-batch-code" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} required /></FormField>
          <FormField id="edit-batch-start" label="Start date *"><Input id="edit-batch-start" type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} required /></FormField>
          <FormField id="edit-batch-end" label="End date"><Input id="edit-batch-end" type="date" value={form.endDate} min={form.startDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} /></FormField>
          <FormField id="edit-batch-capacity" label="Batch capacity"><Input id="edit-batch-capacity" type="number" min="1" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} placeholder="Unlimited" /></FormField>
          <SelectField id="edit-batch-status" name="status" label="Batch status" value={form.status} onValueChange={(value) => setForm({ ...form, status: (value || "UPCOMING") as BatchStatus })} options={statusOptions} />
          {error ? <div className="sm:col-span-2"><Alert variant="destructive" role="alert">{error}</Alert></div> : null}
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Updating…" : "Update batch"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

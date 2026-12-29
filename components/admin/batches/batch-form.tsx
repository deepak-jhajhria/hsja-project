"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, FormField, Input, SelectField } from "@/components/ui";
import { submitJsonForm } from "@/lib/client/submit-json-form";

type Course = { id: string; name: string; code: string };
type Branch = { id: string; name: string; code: string };
type BatchFormProps = { courses: Course[]; branches: Branch[] };
const initialForm = { courseId: "", branchId: "", name: "", code: "", startDate: "", endDate: "", capacity: "" };

export function BatchForm({ courses, branches }: BatchFormProps) {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const submittingRef = useRef(false);

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    updateField(event.target.name as keyof typeof initialForm, event.target.value);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    setError("");
    setSuccess("");
    if (form.endDate && form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      const payload = {
        ...form,
        endDate: form.endDate || null,
        capacity: form.capacity ? Number(form.capacity) : null,
      };
      await submitJsonForm("/api/batches", payload, "Batch creation failed.");
      setSuccess("Batch created successfully!");
      setForm(initialForm);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid min-w-0 gap-4" aria-busy={loading}>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <SelectField className="min-w-0" id="batch-course" name="courseId" label="Select course *" value={form.courseId} onValueChange={(value) => updateField("courseId", value || "")} required placeholder="Choose course" options={courses.map((course) => ({ value: course.id, label: course.name + " (" + course.code + ")" }))} />
        <SelectField className="min-w-0" id="batch-branch" name="branchId" label="Training centre *" value={form.branchId} onValueChange={(value) => updateField("branchId", value || "")} required placeholder="Choose training centre" options={branches.map((branch) => ({ value: branch.id, label: branch.name + " (" + branch.code + ")" }))} />
        <FormField className="min-w-0" id="batch-name" label="Batch name *"><Input id="batch-name" name="name" value={form.name} onChange={handleChange} required maxLength={150} placeholder="Web Development Batch 01" /></FormField>
        <FormField className="min-w-0" id="batch-code" label="Batch code *"><Input id="batch-code" name="code" value={form.code} onChange={handleChange} required maxLength={50} placeholder="WEB-2026-01" /></FormField>
        <FormField className="min-w-0" id="batch-start" label="Start date *"><Input id="batch-start" name="startDate" type="date" value={form.startDate} onChange={handleChange} required /></FormField>
        <FormField className="min-w-0" id="batch-end" label="End date"><Input id="batch-end" name="endDate" type="date" value={form.endDate} onChange={handleChange} min={form.startDate || undefined} /></FormField>
        <FormField className="min-w-0" id="batch-capacity" label="Batch capacity"><Input id="batch-capacity" name="capacity" type="number" value={form.capacity} onChange={handleChange} min="1" step="1" placeholder="30" /></FormField>
      </div>
      {error ? <div className="sm:col-span-2"><Alert variant="destructive" role="alert">{error}</Alert></div> : null}
      {success ? <div className="sm:col-span-2"><Alert variant="success" role="status">{success}</Alert></div> : null}
      {courses.length === 0 ? <div className="sm:col-span-2"><Alert variant="warning" role="status">No active courses available. Create an active course first.</Alert></div> : null}
      {branches.length === 0 ? <div className="sm:col-span-2"><Alert variant="warning" role="status">No active training centres available.</Alert></div> : null}
      <div className="sm:col-span-2"><Button type="submit" disabled={loading || courses.length === 0 || branches.length === 0}>{loading ? "Creating batch…" : "Create batch"}</Button></div>
    </form>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, SelectField, Textarea } from "@/components/ui";

type Student = {
  id: string;
  admissionNo: string;
  user: { name: string; phone: string | null };
};

type Batch = {
  id: string;
  name: string;
  code: string;
  course: { name: string; fees: string };
  branch: { name: string };
};

type AdmissionFormProps = { students: Student[]; batches: Batch[] };

export function AdmissionForm({ students, batches }: AdmissionFormProps) {
  const router = useRouter();
  const [studentId, setStudentId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!studentId || !batchId) {
      setError("Please select a student and batch.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, batchId, remarks }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Admission creation failed.");

      setStudentId("");
      setBatchId("");
      setRemarks("");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
      <SelectField
        id="admission-student"
        name="studentId"
        label="Select student *"
        placeholder="Choose student"
        value={studentId}
        onValueChange={(value) => setStudentId(value || "")}
        required
        options={students.map((student) => ({
          value: student.id,
          label: student.user.name + " (" + student.admissionNo + ")",
        }))}
      />
      <SelectField
        id="admission-batch"
        name="batchId"
        label="Select course batch *"
        placeholder="Choose batch"
        value={batchId}
        onValueChange={(value) => setBatchId(value || "")}
        required
        options={batches.map((batch) => ({
          value: batch.id,
          label: batch.course.name + " - " + batch.name + " (" + batch.branch.name + ")",
        }))}
      />
      <div className="grid gap-1.5">
        <label htmlFor="admission-remarks" className="text-sm font-semibold">Remarks</label>
        <Textarea id="admission-remarks" value={remarks} onChange={(event) => setRemarks(event.target.value)} rows={3} placeholder="Optional remarks" />
      </div>

      {error ? <Alert variant="destructive" role="alert">{error}</Alert> : null}
      {students.length === 0 ? <Alert variant="warning">No registered students available.</Alert> : null}
      {batches.length === 0 ? <Alert variant="warning">No available batches found.</Alert> : null}

      <div>
        <Button type="submit" disabled={loading || students.length === 0 || batches.length === 0}>
          {loading ? "Processing…" : "Create admission"}
        </Button>
      </div>
    </form>
  );
}

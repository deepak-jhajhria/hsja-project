"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, FormField, Input, SelectField } from "@/components/ui";

const attendanceOptions = [
  { label: "Present", value: "PRESENT" },
  { label: "Absent", value: "ABSENT" },
  { label: "Leave", value: "LEAVE" },
];

export function AttendanceForm({ batchId, students, today }: {
  batchId: string;
  students: { id: string; name: string }[];
  today: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const data = new FormData(event.currentTarget);
    try {
      const rows = students.map((student) => ({ admissionId: student.id, status: data.get(student.id) }));
      const response = await fetch("/api/teacher/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchId, day: data.get("day"), rows }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message);
      setMessage("Attendance saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" onSubmit={submit}>
      <p className="text-sm leading-relaxed text-muted-foreground">Choose a status for every student. Saving replaces the statuses for the selected day.</p>
      <div className="max-w-xs"><FormField id="attendance-day" label="Date"><Input id="attendance-day" name="day" type="date" defaultValue={today} max={today} required /></FormField></div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {students.map((student) => <SelectField key={student.id} id={"attendance-" + student.id} name={student.id} label={student.name} placeholder="Choose status" required options={attendanceOptions} />)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy || !students.length}>{busy ? "Saving…" : "Save attendance"}</Button>
        {message ? <Alert role="status" className="flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}

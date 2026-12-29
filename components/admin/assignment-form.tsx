"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, Button, Card, CardContent, FormField, SelectField, Separator } from "@/components/ui";

type Batch = { id: string; name: string; branchId: string };
type Teacher = { id: string; name: string; branchId: string };
type Assignment = { batchId: string; teacherId: string; batch: string; teacher: string };

export function AssignmentForm({
  batches,
  teachers,
  assignments,
  endpoint = "/api/admin/assignments",
}: {
  endpoint?: string;
  batches: Batch[];
  teachers: Teacher[];
  assignments: Assignment[];
}) {
  const [batchId, setBatchId] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const availableTeachers = teachers.filter((teacher) => teacher.branchId === batches.find((batch) => batch.id === batchId)?.branchId);

  async function save(nextBatchId: string, nextTeacherId: string, remove = false) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchId: nextBatchId, teacherId: nextTeacherId, remove }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Assignment could not be updated.");
      setMessage(remove ? "Assignment removed." : "Teacher assigned successfully.");
      if (!remove) { setBatchId(""); setTeacherId(""); }
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Assignment failed.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (batchId && teacherId) void save(batchId, teacherId);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-5">
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <SelectField
              id="assignment-batch"
              name="batch"
              label="Batch *"
              value={batchId}
              onValueChange={(value) => { setBatchId(value || ""); setTeacherId(""); }}
              required
              placeholder="Select batch"
              options={batches.map((batch) => ({ value: batch.id, label: batch.name }))}
            />
            <SelectField
              id="assignment-teacher"
              name="teacher"
              label="Teacher *"
              value={teacherId}
              onValueChange={(value) => setTeacherId(value || "")}
              required
              placeholder={batchId ? "Select teacher" : "Select a batch first"}
              options={availableTeachers.map((teacher) => ({ value: teacher.id, label: teacher.name }))}
            />
            <div className="sm:col-span-2">
              <Button type="submit" disabled={busy || !batchId || !teacherId}>
                {busy ? "Saving…" : "Assign Teacher"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {message && <Alert role="status" variant="default">{message}</Alert>}

      <Card>
        <CardContent className="divide-y p-0">
          {assignments.map((assignment, index) => (
            <div key={assignment.batchId + "-" + assignment.teacherId} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-medium">{assignment.batch}</p>
                <p className="text-sm text-muted-foreground">{assignment.teacher}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">Assigned</Badge>
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => {
                  if (window.confirm("Remove assignment?")) void save(assignment.batchId, assignment.teacherId, true);
                }}>Remove</Button>
              </div>
              {index < assignments.length - 1 ? <Separator className="hidden" /> : null}
            </div>
          ))}
          {!assignments.length && <p className="p-5 text-sm text-muted-foreground">No teacher assignments yet.</p>}
        </CardContent>
      </Card>
    </div>
  );
}

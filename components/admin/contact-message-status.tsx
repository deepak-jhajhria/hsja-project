"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { enquiryStatuses } from "@/lib/enquiry-categories";
import { Alert, Button, FormField, Input, SelectField, Textarea } from "@/components/ui";

export function ContactMessageStatus({
  id,
  initialStatus,
  notes = "",
  followUp = "",
  assignedToId = "",
  staff = [],
}: {
  id: string;
  initialStatus: typeof enquiryStatuses[number];
  notes?: string;
  followUp?: string;
  assignedToId?: string;
  staff?: { id: string; name: string }[];
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/contact-messages/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to save contact update.");
      setMessage("Saved.");
      router.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid min-w-0 gap-3" onSubmit={update}>
      <SelectField id={"contact-status-" + id} name="status" label="Status" defaultValue={initialStatus} options={enquiryStatuses.map((status) => ({ value: status, label: status.replaceAll("_", " ") }))} />
      <FormField id={"contact-notes-" + id} label="Internal notes">
        <Textarea id={"contact-notes-" + id} rows={3} name="internalNotes" defaultValue={notes} maxLength={10000} />
      </FormField>
      <FormField id={"contact-follow-up-" + id} label="Follow-up date">
        <Input id={"contact-follow-up-" + id} type="date" name="followUpAt" defaultValue={followUp} />
      </FormField>
      <SelectField id={"contact-assignee-" + id} name="assignedToId" label="Assigned staff" defaultValue={assignedToId} options={[{ value: "", label: "Unassigned" }, ...staff.map((member) => ({ value: member.id, label: member.name }))]} />
      <FormField id={"contact-activity-" + id} label="Contact history note (optional)">
        <Textarea id={"contact-activity-" + id} name="activityNote" maxLength={1000} rows={2} />
      </FormField>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
        {message ? <Alert role="status" className="flex-1">{message}</Alert> : null}
      </div>
    </form>
  );
}

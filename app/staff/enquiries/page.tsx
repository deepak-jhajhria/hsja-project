import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireBranchAccess } from "@/lib/auth/branch-access";
import { ActionForm } from "@/components/portal/action-form";
import { enquiryStatuses } from "@/lib/enquiry-categories";
import { FormField, Input, SelectField, Textarea } from "@/components/ui";

async function Content() {
  await connection();
  const permissions = await requireBranchAccess("STAFF");
  const records = await prisma.contactMessage.findMany({
    where: { organizationId: permissions.organizationId, assignedToId: permissions.user.id },
    orderBy: [{ followUpAt: "asc" }, { createdAt: "desc" }],
    take: 100,
  });

  return (
    <main className="hsja-container mx-auto w-full max-w-6xl space-y-5 py-8">
      <Link href="/staff" className="font-semibold text-primary underline underline-offset-4">Back to staff portal</Link>
      <header className="space-y-2">
        <h1 className="hsja-heading">My assigned enquiries</h1>
        <p className="text-sm text-muted-foreground">Follow up only on enquiries assigned to your account.</p>
      </header>

      {!records.length ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">No assigned enquiries.</div>
      ) : (
        <div className="grid min-w-0 gap-4 lg:grid-cols-2">
          {records.map((record) => (
            <article key={record.id} className="hsja-card min-w-0 space-y-3 p-4 sm:p-5">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                <h2 className="min-w-0 break-words text-lg font-bold text-primary">{record.name}</h2>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{record.category.replaceAll("_", " ")}</span>
              </div>
              <p className="break-words text-sm text-muted-foreground">{record.phone || "No phone"} · {record.email || "No email"}</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{record.message}</p>
              <ActionForm endpoint="/api/staff/enquiries" label="Save follow-up" className="border-t border-border pt-3">
                <input name="id" type="hidden" value={record.id} />
                <SelectField
                  id={"staff-enquiry-status-" + record.id}
                  name="status"
                  label="Status"
                  defaultValue={record.status}
                  options={enquiryStatuses.map((status) => ({ value: status, label: status.replaceAll("_", " ") }))}
                />
                <FormField id={"staff-enquiry-followup-" + record.id} label="Follow-up date">
                  <Input
                    id={"staff-enquiry-followup-" + record.id}
                    type="date"
                    name="followUpAt"
                    defaultValue={record.followUpAt?.toISOString().slice(0, 10)}
                  />
                </FormField>
                <FormField id={"staff-enquiry-note-" + record.id} label="Contact note">
                  <Textarea id={"staff-enquiry-note-" + record.id} name="note" required maxLength={1000} rows={3} />
                </FormField>
              </ActionForm>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading assigned enquiries…</p>}><Content /></Suspense>;
}

import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireBranchAccess } from "@/lib/auth/branch-access";
import { ActionForm } from "@/components/portal/action-form";
import { FormField, SelectField, Textarea } from "@/components/ui";

async function Content() {
  await connection();
  const permissions = await requireBranchAccess("STAFF");
  const tasks = await prisma.staffTask.findMany({
    where: {
      organizationId: permissions.organizationId,
      assigneeId: permissions.user.id,
      branchId: { in: permissions.branchIds },
    },
    include: { branch: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="hsja-container mx-auto w-full max-w-5xl space-y-5 py-8">
      <Link href="/staff" className="font-medium text-primary underline underline-offset-4">Back to staff portal</Link>
      <header className="space-y-2">
        <h1 className="hsja-heading">My assigned tasks</h1>
        <p className="text-sm text-muted-foreground">Update only the tasks assigned to your account.</p>
      </header>

      {!tasks.length ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">No tasks assigned.</div>
      ) : (
        <div className="grid min-w-0 gap-4 lg:grid-cols-2">
          {tasks.map((task) => (
            <article key={task.id} className="hsja-card min-w-0 space-y-3 p-4 sm:p-5">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                <h2 className="min-w-0 break-words font-bold text-primary">{task.title}</h2>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{task.status.replaceAll("_", " ")}</span>
              </div>
              <p className="text-xs text-muted-foreground">{task.branch.name} · Due: {task.dueAt?.toISOString().slice(0, 10) || "Not set"}</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{task.body}</p>
              {task.progressNote ? (
                <div className="rounded-xl bg-muted/60 p-3">
                  <p className="text-xs font-semibold text-muted-foreground">Latest note</p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm">{task.progressNote}</p>
                </div>
              ) : null}
              {["OPEN", "IN_PROGRESS"].includes(task.status) ? (
                <ActionForm key={task.id + task.status} endpoint="/api/staff/tasks" label="Update task" className="border-t border-border pt-3">
                  <input type="hidden" name="id" value={task.id} />
                  <SelectField
                    id={"staff-task-status-" + task.id}
                    name="status"
                    label="Status"
                    defaultValue={task.status === "OPEN" ? "IN_PROGRESS" : "SUBMITTED"}
                    options={[
                      ...(task.status === "OPEN" ? [{ value: "IN_PROGRESS", label: "Start work" }] : []),
                      { value: "SUBMITTED", label: "Submit for review" },
                    ]}
                  />
                  <FormField id={"staff-task-note-" + task.id} label="Progress or completion note">
                    <Textarea id={"staff-task-note-" + task.id} name="note" maxLength={2000} required rows={3} />
                  </FormField>
                </ActionForm>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading tasks…</p>}><Content /></Suspense>;
}

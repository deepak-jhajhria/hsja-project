import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireBranchAccess } from "@/lib/auth/branch-access";
import { AssignmentForm } from "@/components/admin/assignment-form";
import { ActionForm } from "@/components/portal/action-form";
import { FormField, Input, SelectField, Textarea } from "@/components/ui";

export const metadata = { title: "Branch operations", robots: { index: false, follow: false } };

async function Content() {
  await connection();
  const permissions = await requireBranchAccess("BRANCH_ADMIN");
  const scope = {
    organizationId: permissions.organizationId,
    id: { in: permissions.branchIds },
    status: "ACTIVE" as const,
  };

  const [branches, batches, teachers, assignments, notices, admissions] = await Promise.all([
    prisma.branch.findMany({ where: scope, select: { id: true, name: true } }),
    prisma.batch.findMany({
      where: { branch: scope, status: { in: ["UPCOMING", "RUNNING"] } },
      select: { id: true, name: true, branchId: true },
    }),
    prisma.branchMembership.findMany({
      where: { branch: scope, role: "TEACHER", status: "ACTIVE", user: { status: "ACTIVE" } },
      select: { branchId: true, user: { select: { id: true, name: true } } },
    }),
    prisma.batchTeacher.findMany({
      where: { batch: { branch: scope, status: { in: ["UPCOMING", "RUNNING"] } } },
      select: { batchId: true, teacherId: true, batch: { select: { name: true } }, teacher: { select: { name: true } } },
    }),
    prisma.workspaceRecord.findMany({
      where: {
        organizationId: permissions.organizationId,
        branchId: { in: permissions.branchIds },
        kind: "ANNOUNCEMENT",
        createdById: permissions.user.id,
        status: "PUBLISHED",
        batchId: null,
      },
      select: { id: true, title: true, body: true, branch: { select: { name: true } } },
      take: 100,
      orderBy: { createdAt: "desc" },
    }),
    prisma.admission.groupBy({ by: ["status"], where: { branch: scope }, _count: { _all: true } }),
  ]);

  return (
    <main className="hsja-container mx-auto w-full max-w-6xl space-y-6 py-8">
      <Link href="/branch" className="font-medium text-primary underline underline-offset-4">Branch dashboard</Link>
      <header className="space-y-2">
        <h1 className="hsja-heading">Branch operations</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Manage teacher assignments and branch notices. Use Admissions & fees for explicitly delegated confirmation and pending payment requests. Settlement, refunds and user roles remain restricted.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Admission status overview">
        {admissions.map((admission) => (
          <article className="hsja-card min-w-0 p-4" key={admission.status}>
            <p className="text-sm text-muted-foreground">{admission.status.replaceAll("_", " ")}</p>
            <strong className="mt-1 block text-2xl tabular-nums">{admission._count._all}</strong>
          </article>
        ))}
        {!admissions.length ? <p className="text-sm text-muted-foreground">No admission records to summarise.</p> : null}
      </section>

      <section className="min-w-0 space-y-3">
        <h2 className="text-xl font-bold text-primary">Teacher assignments</h2>
        <AssignmentForm
          endpoint="/api/branch/operations"
          batches={batches}
          teachers={teachers.map((teacher) => ({ ...teacher.user, branchId: teacher.branchId }))}
          assignments={assignments.map((assignment) => ({
            batchId: assignment.batchId,
            teacherId: assignment.teacherId,
            batch: assignment.batch.name,
            teacher: assignment.teacher.name,
          }))}
        />
      </section>

      <section className="min-w-0 space-y-3">
        <h2 className="text-xl font-bold text-primary">Publish branch notice</h2>
        <ActionForm endpoint="/api/branch/operations" label="Publish notice" className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 sm:p-5">
          <input type="hidden" name="action" value="notice" />
          <SelectField
            id="branch-notice-branch"
            name="branchId"
            label="Branch *"
            required
            options={branches.map((branch) => ({ value: branch.id, label: branch.name }))}
          />
          <FormField id="branch-notice-title" label="Title">
            <Input id="branch-notice-title" name="title" required maxLength={200} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField id="branch-notice-body" label="Notice">
              <Textarea id="branch-notice-body" name="body" required maxLength={10000} rows={5} />
            </FormField>
          </div>
        </ActionForm>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-primary">Published notices</h2>
        <div className="grid gap-3 lg:grid-cols-2">
          {notices.map((notice) => (
            <article className="hsja-card min-w-0 space-y-3 p-4" key={notice.id}>
              <div className="min-w-0">
                <h3 className="break-words font-bold text-slate-900">{notice.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{notice.branch?.name}</p>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{notice.body}</p>
              <ActionForm endpoint="/api/branch/operations" label="Archive notice" className="border-t border-border pt-3">
                <input type="hidden" name="action" value="archive" />
                <input type="hidden" name="id" value={notice.id} />
              </ActionForm>
            </article>
          ))}
          {!notices.length ? <p className="text-sm text-muted-foreground">No published notices from your account.</p> : null}
        </div>
      </section>
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading branch operations…</p>}><Content /></Suspense>;
}

import { connection } from "next/server";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  ListTodo,
  MessageSquareText,
  Users,
  type LucideIcon,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireBranchAccess, type PortalRole } from "@/lib/auth/branch-access";
import { workspaceKinds, isWorkspaceKind } from "@/lib/workspace-kinds";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const quickLinks = {
  BRANCH_ADMIN: [
    { label: "Register student", href: "/branch/register-student", icon: Users, primary: true },
    { label: "Class timetable", href: "/branch/timetable", icon: CalendarDays },
    { label: "Manage batches", href: "/branch/batches", icon: GraduationCap },
    { label: "Branch operations", href: "/branch/operations", icon: Building2 },
    { label: "Admissions & fees", href: "/branch/admissions", icon: ClipboardList },
    { label: "Verify student ID", href: "/identity-check", icon: ArrowUpRight },
  ],
  TEACHER: [
    { label: "Learning & submissions", href: "/teacher/learning", icon: BookOpen, primary: true },
    { label: "Class timetable", href: "/teacher/timetable", icon: CalendarDays },
    { label: "Course curriculum", href: "/teacher/curriculum", icon: GraduationCap },
    { label: "Quizzes & results", href: "/teacher/quizzes", icon: ClipboardList },
    { label: "Written assessments", href: "/teacher/written-exams", icon: ListTodo },
  ],
  STAFF: [
    { label: "My assigned enquiries", href: "/staff/enquiries", icon: MessageSquareText, primary: true },
    { label: "My tasks", href: "/staff/tasks", icon: ListTodo },
  ],
} satisfies Record<PortalRole, { label: string; href: string; icon: LucideIcon; primary?: boolean }[]>;

const roleCopy: Record<PortalRole, { title: string; eyebrow: string; description: string; batchTitle: string; updatesTitle: string }> = {
  BRANCH_ADMIN: {
    title: "Branch dashboard",
    eyebrow: "Training centre workspace",
    description: "A clear view of your centre's batches, students, and latest updates.",
    batchTitle: "Branch batches",
    updatesTitle: "Notices & resources",
  },
  TEACHER: {
    title: "Teacher dashboard",
    eyebrow: "Teaching workspace",
    description: "Your assigned batches, learner lists, teaching resources, and notices.",
    batchTitle: "My assigned batches",
    updatesTitle: "Teaching updates & resources",
  },
  STAFF: {
    title: "Staff dashboard",
    eyebrow: "Operations workspace",
    description: "Your assigned enquiries, tasks, and the latest organisation updates.",
    batchTitle: "Assigned work",
    updatesTitle: "Updates & tasks",
  },
};

export async function BranchPortal({ role }: { role: PortalRole }) {
  await connection();
  const { user, branchIds, organizationId } = await requireBranchAccess(role);

  const batches = role === "STAFF" ? [] : await prisma.batch.findMany({
    where: {
      branchId: { in: branchIds },
      ...(role === "TEACHER" ? { teachers: { some: { teacherId: user.id } } } : {}),
    },
    select: {
      id: true,
      name: true,
      code: true,
      status: true,
      branch: { select: { name: true } },
      course: { select: { name: true } },
      admissions: {
        where: { status: { in: ["CONFIRMED", "COMPLETED"] } },
        select: {
          admissionNumber: true,
          student: { select: { user: { select: { name: true } } } },
        },
      },
    },
    take: 100,
  });

  const records = await prisma.workspaceRecord.findMany({
    where: {
      organizationId,
      status: "PUBLISHED",
      kind: {
        in: role === "STAFF"
          ? ["ANNOUNCEMENT", "TASK", "SUPPORT"]
          : role === "TEACHER"
            ? ["ANNOUNCEMENT", "MATERIAL", "TIMETABLE", "ASSIGNMENT", "SUPPORT"]
            : ["ANNOUNCEMENT", "TASK", "TIMETABLE", "SUPPORT"],
      },
      AND: [
        { OR: [{ branchId: null }, { branchId: { in: branchIds } }] },
        { OR: [{ batchId: null }, { batchId: { in: batches.map((batch) => batch.id) } }] },
      ],
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  const studentCount = batches.reduce((total, batch) => total + batch.admissions.length, 0);
  const runningBatchCount = batches.filter((batch) => batch.status === "RUNNING").length;
  const copy = roleCopy[role];

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-8">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={"Welcome back, " + user.name + ". " + copy.description}
      />

      <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Workspace summary">
        <StatCard label="Assigned centres" value={user.branchMemberships.length} description="Active centre assignments" icon={<Building2 size={19} />} />
        <StatCard
          label={role === "STAFF" ? "Assigned batches" : "Running batches"}
          value={role === "STAFF" ? "—" : runningBatchCount}
          description={role === "STAFF" ? "Not part of staff workspace" : batches.length + " batches in your scope"}
          icon={<GraduationCap size={19} />}
        />
        <StatCard
          label="Students in batches"
          value={role === "STAFF" ? "—" : studentCount}
          description="Confirmed and completed admissions"
          icon={<Users size={19} />}
        />
        <StatCard label="Published updates" value={records.length} description="Notices and resources in your scope" icon={<ClipboardList size={19} />} />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{role === "STAFF" ? "Your workspace" : "Quick actions"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Open the tools available to your current role.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickLinks[role].map(({ label, href, icon: Icon, primary }) => (
            <Link
              key={href}
              href={href}
              className={"group flex min-h-20 items-center gap-3 rounded-xl border p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " + (
                primary
                  ? "border-primary/20 bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border-border bg-card text-foreground hover:border-primary/30"
              )}
            >
              <span className={"grid size-10 shrink-0 place-items-center rounded-xl " + (primary ? "bg-white/15" : "bg-primary/10 text-primary")}>
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold">{label}</span>
              <ArrowUpRight size={17} className="shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>

      {role !== "STAFF" ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight">{copy.batchTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Only batches within your active access scope are shown.</p>
            </div>
            <span className="text-sm text-muted-foreground">{batches.length} total</span>
          </div>

          {batches.length ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {batches.map((batch) => (
                <Card key={batch.id} className="gap-0">
                  <CardHeader className="gap-2 border-b border-border/70 pb-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <CardTitle className="text-base">{batch.name}</CardTitle>
                        <CardDescription className="mt-1">{batch.code} · {batch.course.name}</CardDescription>
                      </div>
                      <StatusBadge status={batch.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="grid gap-3 py-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Training centre</p>
                      <p className="mt-1 text-sm font-semibold">{batch.branch.name}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Enrolled learners</p>
                      <p className="mt-1 text-sm font-semibold tabular-nums">{batch.admissions.length}</p>
                    </div>
                  </CardContent>
                  <CardContent className="border-t border-border/70 py-3">
                    <details className="group">
                      <summary className="cursor-pointer list-none text-sm font-semibold text-primary marker:hidden">
                        View students ({batch.admissions.length})
                      </summary>
                      {batch.admissions.length ? (
                        <ul className="mt-3 divide-y divide-border rounded-lg border border-border">
                          {batch.admissions.map((admission) => (
                            <li key={admission.admissionNumber} className="flex flex-wrap justify-between gap-2 px-3 py-2 text-sm">
                              <span className="font-medium">{admission.student.user.name}</span>
                              <span className="text-muted-foreground">{admission.admissionNumber}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-3 text-sm text-muted-foreground">No confirmed students in this batch yet.</p>
                      )}
                    </details>
                    {role === "TEACHER" ? (
                      <Link className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline" href={"/teacher/attendance/" + batch.id}>
                        Record attendance <ArrowUpRight size={15} />
                      </Link>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No assigned batches yet"
              description="Batches will appear here when they are assigned to your centre or teaching account."
              icon={<GraduationCap size={24} />}
              action={role === "BRANCH_ADMIN" ? <Link href="/branch/batches" className="text-sm font-semibold text-primary hover:underline">Open batches</Link> : undefined}
            />
          )}
        </section>
      ) : null}

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">{copy.updatesTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Recently published information available to your workspace.</p>
        </div>
        {records.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {records.map((record) => (
              <Card key={record.id} className="gap-2">
                <CardHeader className="gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    {isWorkspaceKind(record.kind) ? workspaceKinds[record.kind] : record.kind}
                  </p>
                  <CardTitle className="text-base">{record.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{record.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No published updates"
            description="New notices, resources, and assigned updates will appear here."
            icon={<ClipboardList size={24} />}
          />
        )}
      </section>
    </div>
  );
}

import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireBranchAccess } from "@/lib/auth/branch-access";
import { ActionForm } from "@/components/portal/action-form";
import { todayIndia } from "@/lib/timetable-policy";
import { Alert, FormField, Input, SelectField, Textarea } from "@/components/ui";

async function Content() {
  await connection();
  const permissions = await requireBranchAccess("TEACHER");
  const scope = {
    branchId: { in: permissions.branchIds },
    teachers: { some: { teacherId: permissions.user.id } },
    branch: { organizationId: permissions.organizationId, status: "ACTIVE" as const },
  };

  const [batches, exams] = await Promise.all([
    prisma.batch.findMany({
      where: { ...scope, status: { in: ["RUNNING", "UPCOMING"] } },
      select: { id: true, name: true },
      take: 200,
    }),
    prisma.writtenExam.findMany({
      where: { batch: scope },
      include: {
        batch: { select: { name: true, branchId: true } },
        attempts: {
          include: {
            admission: {
              select: {
                batchId: true,
                branchId: true,
                admissionNumber: true,
                student: { select: { user: { select: { name: true } } } },
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 100,
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <main className="hsja-container mx-auto w-full max-w-6xl space-y-5 py-8">
      <Link href="/teacher" className="font-medium text-primary underline underline-offset-4">Teacher portal</Link>
      <header className="space-y-2">
        <h1 className="hsja-heading">Written assessments</h1>
        <p className="max-w-4xl text-sm leading-relaxed text-muted-foreground">
          One written response per admission. Published prompts and final grades are immutable. Grade only submissions belonging to your assigned batch. The recent list is limited to 50 assessments and 100 responses each.
        </p>
      </header>

      {batches.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-primary">Publish an assessment</h2>
          <ActionForm endpoint="/api/teacher/written-exams" label="Publish assessment" className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 sm:p-5">
            <input type="hidden" name="action" value="publish" />
            <SelectField
              id="written-exam-batch"
              name="batchId"
              label="Batch *"
              required
              options={batches.map((batch) => ({ value: batch.id, label: batch.name }))}
            />
            <FormField id="written-exam-title" label="Title">
              <Input id="written-exam-title" name="title" maxLength={150} required />
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="written-exam-prompt" label="Question / instructions">
                <Textarea id="written-exam-prompt" name="prompt" maxLength={5000} rows={5} required />
              </FormField>
            </div>
            <FormField id="written-exam-max-marks" label="Maximum marks">
              <Input id="written-exam-max-marks" name="maxMarks" type="number" min={1} max={100} step={1} required />
            </FormField>
            <FormField id="written-exam-day" label="Last submission date (end of day IST)">
              <Input id="written-exam-day" name="day" type="date" min={todayIndia()} required />
            </FormField>
            <div className="sm:col-span-2">
              <label className="flex min-w-0 items-start gap-2 text-sm leading-relaxed">
                <Input type="checkbox" name="confirm" value="yes" required className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" />
                <span>Publish this assessment to the selected assigned batch.</span>
              </label>
            </div>
          </ActionForm>
        </section>
      ) : (
        <Alert variant="warning">No upcoming or running batches are assigned to your teacher account.</Alert>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-primary">Recent assessments</h2>
        <div className="grid min-w-0 gap-4 lg:grid-cols-2">
          {exams.map((exam) => (
            <article key={exam.id} className="hsja-card min-w-0 space-y-3 p-4 sm:p-5">
              <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                <h3 className="min-w-0 break-words font-bold text-primary">{exam.title}</h3>
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{exam.status}</span>
              </div>
              <p className="text-xs text-muted-foreground">{exam.batch.name} · Maximum: {exam.maxMarks} · Closes: {exam.closesAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{exam.prompt}</p>

              {exam.status === "PUBLISHED" ? (
                <ActionForm endpoint="/api/teacher/written-exams" label="Archive assessment" className="border-t border-border pt-3">
                  <input type="hidden" name="action" value="archive" />
                  <input type="hidden" name="id" value={exam.id} />
                  <label className="flex items-start gap-2 text-sm leading-relaxed">
                    <Input type="checkbox" name="confirm" value="yes" required className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" />
                    <span>Close new submissions. Existing answers remain available.</span>
                  </label>
                </ActionForm>
              ) : null}

              <div className="space-y-2">
                {exam.attempts
                  .filter((attempt) => attempt.admission.batchId === exam.batchId && attempt.admission.branchId === exam.batch.branchId)
                  .map((attempt) => (
                    <details key={attempt.id} className="min-w-0 rounded-xl border border-border p-3">
                      <summary className="cursor-pointer break-words text-sm font-semibold">
                        {attempt.admission.student.user.name} · {attempt.admission.admissionNumber} · {attempt.marks === null ? "Awaiting grading" : `${attempt.marks}/${exam.maxMarks}`}
                      </summary>
                      <p className="my-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{attempt.answer}</p>
                      {attempt.marks === null ? (
                        <ActionForm endpoint="/api/teacher/written-exams" label="Save final grade" className="border-t border-border pt-3">
                          <input type="hidden" name="action" value="grade" />
                          <input type="hidden" name="id" value={attempt.id} />
                          <FormField id={"written-exam-marks-" + attempt.id} label="Marks">
                            <Input id={"written-exam-marks-" + attempt.id} type="number" name="marks" required min={0} max={exam.maxMarks} step={1} />
                          </FormField>
                          <FormField id={"written-exam-feedback-" + attempt.id} label="Feedback">
                            <Textarea id={"written-exam-feedback-" + attempt.id} name="feedback" maxLength={2000} rows={3} />
                          </FormField>
                          <label className="flex items-start gap-2 text-sm leading-relaxed">
                            <Input type="checkbox" name="confirm" value="yes" required className="mt-0.5 size-4 h-4 w-4 shrink-0 accent-primary" />
                            <span>Publish final marks to this student.</span>
                          </label>
                        </ActionForm>
                      ) : (
                        <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">Feedback: {attempt.feedback || "Not provided"}</p>
                      )}
                    </details>
                  ))}
                {!exam.attempts.length ? <p className="text-sm text-muted-foreground">No submissions yet.</p> : null}
              </div>
            </article>
          ))}
          {!exams.length ? <p className="text-sm text-muted-foreground">No written assessments yet.</p> : null}
        </div>
      </section>
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading written assessments…</p>}><Content /></Suspense>;
}

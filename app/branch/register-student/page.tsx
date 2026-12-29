import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireBranchAccess } from "@/lib/auth/branch-access";
import { ActionForm } from "@/components/portal/action-form";
import { FormField, Input, SelectField, Textarea } from "@/components/ui";

async function Content() {
  await connection();
  const permissions = await requireBranchAccess("BRANCH_ADMIN");
  const batches = await prisma.batch.findMany({
    where: {
      status: { in: ["UPCOMING", "RUNNING"] },
      course: { status: "ACTIVE" },
      branch: {
        id: { in: permissions.branchIds },
        organizationId: permissions.organizationId,
        status: "ACTIVE",
        allowStudentRegistration: true,
      },
    },
    select: {
      id: true,
      name: true,
      branch: { select: { name: true } },
      course: { select: { name: true, fees: true } },
    },
    orderBy: { name: "asc" },
    take: 200,
  });

  const batchOptions = batches.map((batch) => ({
    value: batch.id,
    label: `${batch.branch.name} · ${batch.name} · ${batch.course.name} · ₹${batch.course.fees.toString()}`,
  }));

  return (
    <main className="hsja-container mx-auto w-full max-w-4xl space-y-5 py-8">
      <Link href="/branch" className="font-medium text-primary underline underline-offset-4">Back to branch portal</Link>
      <header className="space-y-2">
        <h1 className="hsja-heading">Register new student</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Creates a new student and a pending admission together. This does not activate portal access, confirm admission or collect payment. Existing students must be referred to central administration.
        </p>
      </header>

      {!batchOptions.length ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
          No delegated active batches are available for student registration.
        </div>
      ) : (
        <ActionForm endpoint="/api/branch/register-student" label="Register and create pending admission" className="grid min-w-0 gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 sm:p-5">
          <div className="sm:col-span-2">
            <SelectField id="registration-batch" name="batchId" label="Batch *" required placeholder="Choose a batch" options={batchOptions} />
          </div>
          <FormField id="registration-name" label="Student name">
            <Input id="registration-name" name="name" required maxLength={150} autoComplete="name" />
          </FormField>
          <FormField id="registration-phone" label="Mobile number">
            <Input id="registration-phone" name="phone" type="tel" inputMode="numeric" pattern="[6-9][0-9]{9}" required autoComplete="tel" />
          </FormField>
          <FormField id="registration-email" label="Email (optional)">
            <Input id="registration-email" name="email" type="email" maxLength={254} autoComplete="email" />
          </FormField>
          <FormField id="registration-qualification" label="Qualification">
            <Input id="registration-qualification" name="qualification" maxLength={150} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField id="registration-remarks" label="Remarks">
              <Textarea id="registration-remarks" name="remarks" maxLength={1000} rows={3} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <SelectField
              id="registration-consent"
              name="consent"
              label="Consent recorded *"
              required
              placeholder="Select consent status"
              options={[{ value: "yes", label: "Yes, student or authorised guardian consent recorded" }]}
            />
          </div>
        </ActionForm>
      )}
    </main>
  );
}

export default function Page() {
  return <Suspense fallback={<p className="p-6 text-sm text-muted-foreground">Loading registration…</p>}><Content /></Suspense>;
}

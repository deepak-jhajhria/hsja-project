import { prisma } from "@/lib/prisma";
import { Layers } from "lucide-react";
import { BatchForm } from "@/components/admin/batches/batch-form";
import { BatchesDataTable } from "@/components/admin/batches/batches-data-table";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function BatchesPage() {
  const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "EDUCATION");
  const [courses, branches, batches] = await Promise.all([
    prisma.course.findMany({ where: { status: "ACTIVE" }, select: { id: true, name: true, code: true }, orderBy: { name: "asc" } }),
    prisma.branch.findMany({ where: { organizationId, status: "ACTIVE" }, select: { id: true, name: true, code: true }, orderBy: { name: "asc" } }),
    prisma.batch.findMany({
      where: { branch: { organizationId } },
      include: { course: true, branch: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const rows = batches.map((batch) => ({
    id: batch.id,
    name: batch.name,
    code: batch.code,
    course: batch.course.name,
    centre: batch.branch.name,
    startDate: batch.startDate.toISOString().slice(0, 10),
    endDate: batch.endDate?.toISOString().slice(0, 10) ?? null,
    capacity: batch.capacity,
    status: batch.status,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Batch Management</h2>
        <p className="mt-1 text-sm text-gray-500">Create and manage course batches across HSJA training centres.</p>
      </div>
      <section className="rounded-xl border bg-white p-4 sm:p-5">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Create New Batch</h3>
        <BatchForm courses={courses} branches={branches} />
      </section>
      <section className="min-w-0 rounded-xl border bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-gray-900">All Batches</h3>
          <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">{batches.length} Batches</span>
        </div>
        <BatchesDataTable batches={rows} />
      </section>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import { StaffForm } from "@/components/admin/teachers/staff-form";
import { StaffDataTable } from "@/components/admin/teachers/staff-data-table";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function TeachersPage() {
  const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "STAFF");
  const [staff, branches] = await Promise.all([
    prisma.user.findMany({
      where: {
        branchMemberships: {
          some: {
            branch: { organizationId },
            role: { in: ["TEACHER", "BRANCH_ADMIN", "STAFF"] },
          },
        },
      },
      include: {
        branchMemberships: {
          where: {
            branch: { organizationId },
            role: { in: ["TEACHER", "BRANCH_ADMIN", "STAFF"] },
          },
          include: { branch: { select: { id: true, name: true, code: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.branch.findMany({
      where: { organizationId, status: "ACTIVE" },
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const rows = staff.flatMap((user) => user.branchMemberships.map((membership) => ({
    id: user.id,
    membershipId: membership.id,
    name: user.name,
    email: user.email || "",
    phone: user.phone || "",
    branchId: membership.branchId,
    branchName: membership.branch.name,
    role: membership.role as "TEACHER" | "BRANCH_ADMIN" | "STAFF",
    status: membership.status as "ACTIVE" | "INACTIVE" | "SUSPENDED",
  })));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Teachers &amp; Team</h2>
          <p className="mt-1 text-sm text-gray-500">Manage HSJA teachers and training centre staff.</p>
        </div>
        <StaffForm branches={branches} />
      </div>
      <section className="min-w-0 rounded-xl border bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-gray-900">All Teachers &amp; Staff</h3>
          <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">{rows.length} Staff memberships</span>
        </div>
        <StaffDataTable staff={rows} branches={branches} />
      </section>
    </div>
  );
}

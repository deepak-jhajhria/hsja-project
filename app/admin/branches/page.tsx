import { prisma } from "@/lib/prisma";
import { Building2 } from "lucide-react";
import { BranchForm } from "@/components/admin/branches/branch-form";
import { BranchesDataTable } from "@/components/admin/branches/branches-data-table";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function BranchesPage() {
  const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "ORGANISATION");
  const branches = await prisma.branch.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
  });

  const rows = branches.map((branch) => ({
    id: branch.id,
    name: branch.name,
    code: branch.code,
    type: branch.type,
    status: branch.status,
    address: branch.address,
    city: branch.city,
    district: branch.district,
    state: branch.state,
    postalCode: branch.postalCode,
    phone: branch.phone,
    email: branch.email,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Training Centres</h2>
          <p className="mt-1 text-sm text-gray-500">Manage all HSJA training centres from one place.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <BranchForm />
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-emerald-700">
            <Building2 size={20} /><span className="text-sm font-medium">{branches.length} Centres</span>
          </div>
        </div>
      </div>
      <section className="min-w-0 rounded-xl border bg-white p-4 sm:p-5">
        <h3 className="mb-4 font-semibold text-gray-900">All Training Centres</h3>
        <BranchesDataTable branches={rows} />
      </section>
    </div>
  );
}

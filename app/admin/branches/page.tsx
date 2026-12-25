
import { prisma } from "@/lib/prisma";
import { Building2 } from "lucide-react";
import { BranchForm } from "@/components/admin/branches/branch-form";
import { EditBranchForm } from "@/components/admin/branches/edit-branch-form";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function BranchesPage() {
    const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"ORGANISATION");
    const branches = await prisma.branch.findMany({
        where: { organizationId },
        orderBy: {
            createdAt: "desc",
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        Training Centres
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage all HSJA training centres from one place.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <BranchForm />

                    <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-emerald-700">
                        <Building2 size={20} />
                        <span className="text-sm font-medium">
                            {branches.length} Centres
                        </span>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border bg-white">
                <div className="border-b px-5 py-4">
                    <h3 className="font-semibold text-gray-900">
                        All Training Centres
                    </h3>
                </div>

                {branches.length === 0 ? (
                    <div className="p-10 text-center">
                        <Building2
                            size={36}
                            className="mx-auto text-gray-400"
                        />
                        <h3 className="mt-3 font-semibold text-gray-800">
                            No Training Centres Found
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Training centres added to HSJA will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-3">Centre Name</th>
                                    <th className="px-5 py-3">Centre Code</th>
                                    <th className="px-5 py-3">City</th>
                                    <th className="px-5 py-3">Phone</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {branches.map((branch) => (
                                    <tr key={branch.id}>
                                        <td className="px-5 py-4 font-medium text-gray-900">
                                            {branch.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {branch.code}
                                        </td>

                                        <td className="px-5 py-4">
                                            {branch.city || "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {branch.phone || "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                    branch.status === "ACTIVE"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {branch.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <EditBranchForm
                                                branch={{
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
                                                }}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}


import { prisma } from "@/lib/prisma";
import { Users } from "lucide-react";
import { StaffForm } from "@/components/admin/teachers/staff-form";
import { EditStaffForm } from "@/components/admin/teachers/edit-staff-form";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function TeachersPage() {
    const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"STAFF");
    const [staff, branches] = await Promise.all([
        prisma.user.findMany({
            where: {
                branchMemberships: {
                    some: {
                        branch: { organizationId },
                        role: {
                            in: ["TEACHER", "BRANCH_ADMIN", "STAFF"],
                        },
                    },
                },
            },
            include: {
                branchMemberships: {
                    where: {
                        branch: { organizationId },
                        role: {
                            in: ["TEACHER", "BRANCH_ADMIN", "STAFF"],
                        },
                    },
                    include: {
                        branch: {
                            select: {
                                id: true,
                                name: true,
                                code: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        }),

        prisma.branch.findMany({
            where: {
                organizationId,
                status: "ACTIVE",
            },
            select: {
                id: true,
                name: true,
                code: true,
            },
            orderBy: {
                name: "asc",
            },
        }),
    ]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        Teachers & Team
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage HSJA teachers and training centre staff.
                    </p>
                </div>

                <StaffForm branches={branches} />
            </div>

            <div className="rounded-xl border bg-white">
                <div className="flex items-center justify-between border-b px-5 py-4">
                    <h3 className="font-semibold text-gray-900">
                        All Teachers & Staff
                    </h3>

                    <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                        {staff.length} Staff
                    </span>
                </div>

                {staff.length === 0 ? (
                    <div className="p-10 text-center">
                        <Users size={40} className="mx-auto text-gray-400" />

                        <h3 className="mt-3 font-semibold text-gray-800">
                            No Staff Found
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Teachers and branch admins will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-3">Name</th>
                                    <th className="px-5 py-3">Email</th>
                                    <th className="px-5 py-3">Phone</th>
                                    <th className="px-5 py-3">Training Centre</th>
                                    <th className="px-5 py-3">Role</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {staff.map((user) =>
                                    user.branchMemberships.map((membership) => (
                                        <tr key={membership.id}>
                                            <td className="px-5 py-4 font-medium text-gray-900">
                                                {user.name}
                                            </td>

                                            <td className="px-5 py-4">
                                                {user.email || "-"}
                                            </td>

                                            <td className="px-5 py-4">
                                                {user.phone || "-"}
                                            </td>

                                            <td className="px-5 py-4">
                                                {membership.branch.name}
                                            </td>

                                            <td className="px-5 py-4">
                                                {membership.role}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${membership.status === "ACTIVE"
                                                        ? "bg-green-100 text-green-700"
                                                        : membership.status === "INACTIVE"
                                                            ? "bg-red-100 text-red-700"
                                                            : "bg-yellow-100 text-yellow-700"
                                                        }`}
                                                >
                                                    {membership.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <EditStaffForm
                                                    staff={{
                                                        id: user.id,
                                                        membershipId: membership.id,
                                                        name: user.name,
                                                        email: user.email || "",
                                                        phone: user.phone || "",
                                                        branchId: membership.branchId,
                                                        role: membership.role as
                                                            | "TEACHER"
                                                            | "BRANCH_ADMIN" | "STAFF",
                                                        status: membership.status,
                                                    }}
                                                    branches={branches}
                                                />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

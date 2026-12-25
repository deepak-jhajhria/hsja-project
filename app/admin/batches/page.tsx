
import { prisma } from "@/lib/prisma";
import { Layers } from "lucide-react";
import { BatchForm } from "@/components/admin/batches/batch-form";
import { EditBatchForm } from "@/components/admin/batches/edit-batch-form";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function BatchesPage() {
    const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"EDUCATION");
    const [courses, branches, batches] = await Promise.all([
        prisma.course.findMany({
            where: {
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

        prisma.batch.findMany({
            where: { branch: { organizationId } },
            include: {
                course: true,
                branch: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        }),
    ]);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Batch Management
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Create and manage course batches across HSJA training centres.
                </p>
            </div>

            <div className="rounded-xl border bg-white p-5">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Create New Batch
                </h3>

                <BatchForm
                    courses={courses}
                    branches={branches}
                />
            </div>

            <div className="rounded-xl border bg-white">
                <div className="flex items-center justify-between border-b px-5 py-4">
                    <h3 className="font-semibold text-gray-900">
                        All Batches
                    </h3>

                    <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                        {batches.length} Batches
                    </span>
                </div>

                {batches.length === 0 ? (
                    <div className="p-10 text-center">
                        <Layers
                            size={40}
                            className="mx-auto text-gray-400"
                        />

                        <h3 className="mt-3 font-semibold text-gray-800">
                            No Batches Found
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Created batches will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-3">Batch Code</th>
                                    <th className="px-5 py-3">Batch Name</th>
                                    <th className="px-5 py-3">Course</th>
                                    <th className="px-5 py-3">Training Centre</th>
                                    <th className="px-5 py-3">Start Date</th>
                                    <th className="px-5 py-3">Capacity</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {batches.map((batch) => (
                                    <tr key={batch.id}>
                                        <td className="px-5 py-4 font-medium">
                                            {batch.code}
                                        </td>

                                        <td className="px-5 py-4">
                                            {batch.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {batch.course.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {batch.branch.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {new Date(
                                                batch.startDate
                                            ).toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="px-5 py-4">
                                            {batch.capacity ?? "Unlimited"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                                                {batch.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <EditBatchForm
                                                batch={{
                                                    id: batch.id,
                                                    name: batch.name,
                                                    code: batch.code,
                                                    startDate: batch.startDate
                                                        .toISOString()
                                                        .slice(0, 10),
                                                    endDate: batch.endDate
                                                        ? batch.endDate
                                                            .toISOString()
                                                            .slice(0, 10)
                                                        : null,
                                                    capacity: batch.capacity,
                                                    status: batch.status,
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

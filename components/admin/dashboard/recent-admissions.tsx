import { prisma } from "@/lib/prisma";
import { ClipboardList } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";
import { DashboardRecordsTable } from "./dashboard-records-table";

export async function RecentAdmissions({ organizationId }: { organizationId: string }) {
    const admissions = await prisma.admission.findMany({
        where: { branch: { organizationId } },
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
            student: {
                include: {
                    user: { select: { name: true } },
                },
            },
            batch: {
                include: {
                    course: { select: { name: true } },
                },
            },
            branch: { select: { name: true } },
        },
    });

    return (
        <section className="min-w-0 space-y-4">
            <AdminSectionHeading
                title="Recent admissions"
                description="Latest 5 student admission records."
                icon={ClipboardList}
                href="/admin/admissions"
                linkLabel="View all"
            />

            <DashboardRecordsTable kind="admissions" label="Recent admissions" emptyMessage="No admission records found." rows={admissions.map((admission) => ({ id: admission.id, name: admission.student.user.name, reference: admission.admissionNumber, course: admission.batch.course.name, centre: admission.branch.name, date: admission.admissionDate.toISOString(), status: admission.status }))} />
        </section>
    );
}

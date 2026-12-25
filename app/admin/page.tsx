import {connection} from "next/server";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {adminActions} from "@/lib/auth/action-grants";

import Link from "next/link";
import { Suspense } from "react";
import {
    BookOpen,
    Users,
    ClipboardList,
    CreditCard,
    Building2,
    ArrowRight,
} from "lucide-react";

import { MonthlyCollectionChart } from "@/components/admin/dashboard/monthly-collection-chart";
import { DashboardSummary } from "@/components/admin/dashboard/dashboard-summary";
import { QuickActions } from "@/components/admin/dashboard/quick-actions";
import { RecentAdmissions } from "@/components/admin/dashboard/recent-admissions";
import { RecentPayments } from "@/components/admin/dashboard/recent-payments";
import { RecentRefunds } from "@/components/admin/dashboard/recent-refunds";
import { ActivitySummary } from "@/components/admin/dashboard/activity-summary";
import { CentreOverview } from "@/components/admin/dashboard/centre-overview";

const modules = [
    {
        title: "Courses",
        description: "Manage courses, fees and duration.",
        href: "/admin/courses",
        icon: BookOpen,
    },
    {
        title: "Admissions",
        description: "Manage student admission records.",
        href: "/admin/admissions",
        icon: ClipboardList,
    },
    {
        title: "Students",
        description: "View and manage student profiles.",
        href: "/admin/students",
        icon: Users,
    },
    {
        title: "Training Centres",
        description: "Manage HSJA training branches.",
        href: "/admin/branches",
        icon: Building2,
    },
    {
        title: "Fees & Payments",
        description: "Manage fees and payment records.",
        href: "/admin/payments",
        icon: CreditCard,
    },
];

function SectionSkeleton() {
    return (
        <div className="animate-pulse space-y-4">
            <div className="h-6 w-48 rounded bg-gray-200" />
            <div className="h-4 w-64 rounded bg-gray-100" />
            <div className="h-32 rounded-xl border bg-gray-50" />
        </div>
    );
}

function FullDashboard({organizationId}:{organizationId:string}) {
    return (
        <div className="hsja-dashboard space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Dashboard Overview
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                    Welcome to HSJA Management System.
                </p>
            </div>

            <div className="hsja-dashboard-welcome">
                <h3 className="text-lg font-semibold">
                    Your organisation at a glance
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                    Manage your organisation, students, courses,
                    admissions and other activities from one place.
                </p>
            </div>

            <DashboardSummary />

            <div className="hsja-dashboard-analytics grid min-w-0 items-start gap-4">
                <MonthlyCollectionChart />
                <Suspense fallback={<SectionSkeleton />}>
                    <ActivitySummary organizationId={organizationId} />
                </Suspense>
            </div>

            <Suspense fallback={<SectionSkeleton />}>
                <CentreOverview organizationId={organizationId} />
            </Suspense>

            <QuickActions />

            <Suspense fallback={<SectionSkeleton />}>
                <RecentAdmissions organizationId={organizationId} />
            </Suspense>

            <Suspense fallback={<SectionSkeleton />}>
                <RecentPayments organizationId={organizationId} />
            </Suspense>

            <Suspense fallback={<SectionSkeleton />}>
                <RecentRefunds organizationId={organizationId} />
            </Suspense>

            <div>
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Management Modules
                </h3>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {modules.map((module) => {
                        const Icon = module.icon;

                        return (
                            <Link
                                key={module.href}
                                href={module.href}
                                className="group rounded-xl border bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
                                        <Icon size={22} />
                                    </div>

                                    <ArrowRight
                                        size={18}
                                        className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                                    />
                                </div>

                                <h4 className="mt-4 font-semibold text-gray-900">
                                    {module.title}
                                </h4>

                                <p className="mt-1 text-sm text-gray-500">
                                    {module.description}
                                </p>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

async function DashboardContent(){await connection();const p=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"]);if(adminActions.every(a=>p.grants.includes(a)))return <FullDashboard organizationId={p.organizationId}/>;return <section className="hsja-card space-y-3 p-5"><h1 className="hsja-heading">Welcome to HSJA</h1><p>Use the navigation to open your delegated modules. Organisation-wide dashboard totals require all operational grants.</p>{p.grants.includes("NGO")&&<Link href="/admin/ngo-mobile" className="hsja-button hsja-button-primary">Open NGO workspace</Link>}</section>;}
export default function AdminPage(){return <Suspense fallback={<SectionSkeleton/>}><DashboardContent/></Suspense>}

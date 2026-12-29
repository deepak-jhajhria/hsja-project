import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import {
    ArrowUpRight,
    BookOpen,
    Building2,
    ClipboardList,
    CreditCard,
    GraduationCap,
    Users,
} from "lucide-react";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { adminActions } from "@/lib/auth/action-grants";
import { MonthlyCollectionChart } from "@/components/admin/dashboard/monthly-collection-chart";
import { DashboardSummary } from "@/components/admin/dashboard/dashboard-summary";
import { QuickActions } from "@/components/admin/dashboard/quick-actions";
import { PageHeader } from "@/components/shared/page-header";
import { RecentAdmissions } from "@/components/admin/dashboard/recent-admissions";
import { RecentPayments } from "@/components/admin/dashboard/recent-payments";
import { RecentRefunds } from "@/components/admin/dashboard/recent-refunds";
import { ActivitySummary } from "@/components/admin/dashboard/activity-summary";
import { CentreOverview } from "@/components/admin/dashboard/centre-overview";

const modules = [
    { title: "Admissions", description: "Review and manage student applications.", href: "/admin/admissions", icon: ClipboardList, tone: "blue" },
    { title: "Students", description: "Open learner records and profiles.", href: "/admin/students", icon: Users, tone: "violet" },
    { title: "Courses", description: "Manage programmes and curriculum.", href: "/admin/courses", icon: BookOpen, tone: "teal" },
    { title: "Training centres", description: "Review branches and centre activity.", href: "/admin/branches", icon: Building2, tone: "amber" },
    { title: "Fees & payments", description: "Review collections and transactions.", href: "/admin/payments", icon: CreditCard, tone: "green" },
    { title: "Staff & teachers", description: "Manage people and teaching teams.", href: "/admin/teachers", icon: GraduationCap, tone: "slate" },
];

function SectionSkeleton() {
    return (
        <div className="hsja-admin-section-skeleton" aria-label="Loading dashboard section">
            <div className="h-5 w-44 rounded bg-slate-200" />
            <div className="h-3 w-64 max-w-full rounded bg-slate-100" />
            <div className="h-28 rounded-2xl border border-slate-100 bg-white" />
        </div>
    );
}

function FullDashboard({ organizationId }: { organizationId: string }) {
    return (
        <div className="hsja-admin-dashboard space-y-7">
            <PageHeader
                eyebrow="Organisation overview"
                title="Dashboard"
                description="A clear view of people, programmes, centres and finance across HSJA."
                actions={
                    <>
                        <Link href="/admin/reports" className="hsja-button hsja-button-secondary">View reports</Link>
                        <Link href="/admin/organisation" className="hsja-button hsja-button-primary">Organisation settings</Link>
                    </>
                }
            />

            <section className="hsja-admin-dashboard-welcome">
                <div className="hsja-admin-dashboard-welcome-copy">
                    <span className="hsja-admin-dashboard-eyebrow">YOUR ORGANISATION AT A GLANCE</span>
                    <h2>Welcome to your management workspace</h2>
                    <p>Monitor the work that matters and move quickly to the tools your team uses every day.</p>
                </div>
                <div className="hsja-admin-dashboard-welcome-mark" aria-hidden="true">
                    <span><Building2 size={27} /></span>
                    <span><Users size={22} /></span>
                    <span><CreditCard size={20} /></span>
                </div>
            </section>

            <DashboardSummary />

            <div className="hsja-dashboard-analytics hsja-admin-dashboard-analytics grid min-w-0 items-start gap-5">
                <MonthlyCollectionChart />
                <Suspense fallback={<SectionSkeleton />}>
                    <ActivitySummary organizationId={organizationId} />
                </Suspense>
            </div>

            <Suspense fallback={<SectionSkeleton />}>
                <CentreOverview organizationId={organizationId} />
            </Suspense>

            <QuickActions />

            <div className="hsja-admin-dashboard-tables">
                <Suspense fallback={<SectionSkeleton />}>
                    <RecentAdmissions organizationId={organizationId} />
                </Suspense>
                <Suspense fallback={<SectionSkeleton />}>
                    <RecentPayments organizationId={organizationId} />
                </Suspense>
                <Suspense fallback={<SectionSkeleton />}>
                    <RecentRefunds organizationId={organizationId} />
                </Suspense>
            </div>

            <section className="hsja-admin-dashboard-section">
                <div className="hsja-admin-section-heading">
                    <div className="hsja-admin-section-heading-copy">
                        <span className="hsja-admin-section-icon"><BookOpen size={18} /></span>
                        <div><h2>Management modules</h2><p>Jump directly into a core area of the organisation.</p></div>
                    </div>
                </div>
                <div className="hsja-admin-module-grid">
                    {modules.map(({ title, description, href, icon: Icon, tone }) => (
                        <Link key={href} href={href} className="hsja-admin-module-card">
                            <span className={`hsja-admin-module-icon is-${tone}`}><Icon size={20} /></span>
                            <span className="hsja-admin-module-copy"><strong>{title}</strong><small>{description}</small></span>
                            <ArrowUpRight size={17} className="hsja-admin-module-arrow" aria-hidden="true" />
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}

async function DashboardContent() {
    await connection();
    const permissions = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"]);
    if (adminActions.every((action) => permissions.grants.includes(action))) {
        return <FullDashboard organizationId={permissions.organizationId} />;
    }
    return (
        <section className="hsja-card space-y-3 p-5">
            <h1 className="hsja-heading">Welcome to HSJA</h1>
            <p>Use the navigation to open your delegated modules. Organisation-wide dashboard totals require all operational grants.</p>
            {permissions.grants.includes("NGO") ? (
                <Link href="/admin/ngo-mobile" className="hsja-button hsja-button-primary">Open NGO workspace</Link>
            ) : null}
        </section>
    );
}

export default function AdminPage() {
    return <Suspense fallback={<SectionSkeleton />}><DashboardContent /></Suspense>;
}

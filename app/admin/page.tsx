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

const moduleIconStyles: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    teal: "bg-teal-50 text-teal-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    slate: "bg-slate-100 text-slate-600",
};

function SectionSkeleton() {
    return (
        <div className="grid gap-3 py-2" aria-label="Loading dashboard section">
            <div className="h-5 w-44 rounded bg-slate-200" />
            <div className="h-3 w-64 max-w-full rounded bg-slate-100" />
            <div className="h-28 rounded-2xl border border-slate-100 bg-white" />
        </div>
    );
}

function FullDashboard({ organizationId }: { organizationId: string }) {
    return (
        <div className="hsja-admin-dashboard mx-auto w-full max-w-[1560px] space-y-7 sm:space-y-8">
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

            <section className="hsja-dashboard-welcome relative flex min-h-[164px] items-center justify-between gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#123D32] via-[#205646] to-[#2F6B56] p-[clamp(22px,3.4vw,38px)] text-white shadow-xl max-sm:min-h-[140px] max-sm:p-5">
                <div className="relative z-10 max-w-[660px]">
                    <span className="hsja-dashboard-welcome-eyebrow mb-2.5 inline-block text-[.65rem] font-extrabold tracking-[.15em] text-[#F5E8C6]">YOUR ORGANISATION AT A GLANCE</span>
                    <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">Welcome to your management workspace</h2>
                    <p className="mt-2 max-w-[560px] text-sm leading-relaxed text-white/85">Monitor the work that matters and move quickly to the tools your team uses every day.</p>
                </div>
                <div className="relative hidden h-28 w-44 shrink-0 items-center justify-center sm:flex" aria-hidden="true">
                    <span className="absolute grid size-16 -translate-x-9 translate-y-2 -rotate-6 place-items-center rounded-2xl border border-white/25 bg-white/10 text-white backdrop-blur-sm"><Building2 size={27} /></span>
                    <span className="absolute grid size-16 translate-x-8 -translate-y-3 rotate-6 place-items-center rounded-2xl border border-white/25 bg-white/10 text-white backdrop-blur-sm"><Users size={22} /></span>
                    <span className="absolute grid size-12 translate-x-12 translate-y-9 rotate-6 place-items-center rounded-xl border border-white/25 bg-white/10 text-white backdrop-blur-sm"><CreditCard size={20} /></span>
                </div>
            </section>

            <DashboardSummary />

            <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,1fr)]">
                <MonthlyCollectionChart />
                <Suspense fallback={<SectionSkeleton />}>
                    <ActivitySummary organizationId={organizationId} />
                </Suspense>
            </div>

            <Suspense fallback={<SectionSkeleton />}>
                <CentreOverview organizationId={organizationId} />
            </Suspense>

            <QuickActions />

            <div className="grid min-w-0 gap-7">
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

            <section className="min-w-0">
                <div className="mb-4 flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-blue-700 shadow-sm"><BookOpen size={18} /></span>
                        <div><h2 className="text-base font-extrabold tracking-tight text-slate-800">Management modules</h2><p className="mt-0.5 text-xs text-slate-500">Jump directly into a core area of the organisation.</p></div>
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {modules.map(({ title, description, href, icon: Icon, tone }) => (
                        <Link key={href} href={href} className="group flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none">
                            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${moduleIconStyles[tone]}`}><Icon size={20} /></span>
                            <span className="flex min-w-0 flex-1 flex-col gap-1"><strong className="text-sm font-bold text-slate-800">{title}</strong><small className="text-xs leading-relaxed text-slate-500">{description}</small></span>
                            <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-700 motion-reduce:transition-none" aria-hidden="true" />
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

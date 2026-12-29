"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Users,
    UserCheck,
    BookOpen,
    Building2,
    ClipboardList,
    IndianRupee,
} from "lucide-react";

type SummaryData = {
    totalStudents: number;
    activeStudents: number;
    activeCourses: number;
    activeCentres: number;
    totalAdmissions: number;
    totalFeesReceived: number;
};

const cards = [
    { key: "totalStudents", title: "Total students", helper: "All registered learners", icon: Users, tone: "blue", href: "/admin/students" },
    { key: "activeStudents", title: "Active students", helper: "Currently enrolled", icon: UserCheck, tone: "green", href: "/admin/students" },
    { key: "activeCourses", title: "Active courses", helper: "Available programmes", icon: BookOpen, tone: "violet", href: "/admin/courses" },
    { key: "activeCentres", title: "Training centres", helper: "Organisation locations", icon: Building2, tone: "amber", href: "/admin/branches" },
    { key: "totalAdmissions", title: "Total admissions", helper: "Recorded applications", icon: ClipboardList, tone: "cyan", href: "/admin/admissions" },
    { key: "totalFeesReceived", title: "Fees received", helper: "Recorded collections", icon: IndianRupee, tone: "emerald", href: "/admin/payments" },
] as const;

const iconStyles = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    violet: "bg-violet-50 text-violet-700",
    amber: "bg-amber-50 text-amber-700",
    cyan: "bg-cyan-50 text-cyan-700",
    emerald: "bg-emerald-50 text-emerald-700",
};

export function DashboardSummary() {
    const [data, setData] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        async function loadSummary() {
            try {
                const response = await fetch("/api/admin/dashboard/summary", { signal: controller.signal, cache: "no-store" });
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || "Unable to load dashboard.");
                setData(result);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") return;
                setError(err instanceof Error ? err.message : "Something went wrong.");
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        loadSummary();
        return () => controller.abort();
    }, []);

    const formatValue = (key: (typeof cards)[number]["key"], value: number) =>
        key === "totalFeesReceived" ? `₹${value.toLocaleString("en-IN")}` : value.toLocaleString("en-IN");

    return (
        <section className="min-w-0" aria-label="Organisation statistics">
            {error ? <p className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700" role="status">{error} Summary values may be temporarily unavailable.</p> : null}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5">
                {cards.map(({ key, title, helper, icon: Icon, tone, href }) => {
                    const featured = key === "totalStudents";
                    return (
                        <Link
                            key={key}
                            href={href}
                            className={`group grid min-h-[140px] min-w-0 grid-cols-[1fr_auto] content-start gap-x-2.5 gap-y-1.5 rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none sm:min-h-[148px] sm:p-[17px] ${featured ? "border-blue-700 bg-gradient-to-br from-blue-700 to-blue-800 text-white hover:border-blue-800" : "border-slate-200 bg-white text-slate-800 hover:border-blue-200"}`}
                        >
                            <span className={`col-start-2 row-span-2 grid size-10 place-items-center rounded-xl ${featured ? "bg-white/15 text-white" : iconStyles[tone]}`}>
                                <Icon size={20} strokeWidth={1.9} />
                            </span>
                            <span className={`text-xs font-bold ${featured ? "text-blue-100" : "text-slate-600"}`}>{title}</span>
                            <strong className="col-span-2 break-words text-2xl font-extrabold leading-tight tracking-tight tabular-nums sm:text-[1.85rem]" aria-live="polite">
                                {loading ? <span className={`block h-7 w-20 animate-pulse rounded-lg motion-reduce:animate-none ${featured ? "bg-white/20" : "bg-slate-100"}`} aria-label="Loading" /> : formatValue(key, data?.[key] ?? 0)}
                            </strong>
                            <span className={`col-span-2 text-xs ${featured ? "text-blue-100/80" : "text-slate-400"}`}>{helper}</span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}

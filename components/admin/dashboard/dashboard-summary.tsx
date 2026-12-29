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
        <section className="hsja-admin-dashboard-section" aria-label="Organisation statistics">
            {error ? <p className="hsja-admin-inline-error" role="status">{error} Summary values may be temporarily unavailable.</p> : null}
            <div className="hsja-admin-metrics-grid">
                {cards.map(({ key, title, helper, icon: Icon, tone, href }) => (
                    <Link key={key} href={href} className={`hsja-admin-metric-card ${key === "totalStudents" ? "is-featured" : ""}`}>
                        <span className={`hsja-admin-metric-icon is-${tone}`}>
                            <Icon size={20} strokeWidth={1.9} />
                        </span>
                        <span className="hsja-admin-metric-label">{title}</span>
                        <strong className="hsja-admin-metric-value" aria-live="polite">
                            {loading ? <span className="hsja-admin-value-skeleton" aria-label="Loading" /> : formatValue(key, data?.[key] ?? 0)}
                        </strong>
                        <span className="hsja-admin-metric-helper">{helper}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}


"use client";

import { useEffect, useState } from "react";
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
    {
        key: "totalStudents",
        title: "Total Students",
        icon: Users,
        color: "blue",
    },
    {
        key: "activeStudents",
        title: "Active Students",
        icon: UserCheck,
        color: "green",
    },
    {
        key: "activeCourses",
        title: "Active Courses",
        icon: BookOpen,
        color: "purple",
    },
    {
        key: "activeCentres",
        title: "Training Centres",
        icon: Building2,
        color: "orange",
    },
    {
        key: "totalAdmissions",
        title: "Total Admissions",
        icon: ClipboardList,
        color: "indigo",
    },
    {
        key: "totalFeesReceived",
        title: "Fees Received",
        icon: IndianRupee,
        color: "emerald",
    },
] as const;

export function DashboardSummary() {
    const [data, setData] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadSummary() {
            try {
                const response = await fetch(
                    "/api/admin/dashboard/summary"
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.error || "Unable to load dashboard."
                    );
                }

                setData(result);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        }

        loadSummary();
    }, []);

    function formatValue(
        key: (typeof cards)[number]["key"],
        value: number
    ) {
        if (key === "totalFeesReceived") {
            return `₹${value.toLocaleString("en-IN")}`;
        }

        return value.toLocaleString("en-IN");
    }

    const colorClasses = {
        blue: "bg-blue-100 text-blue-700",
        green: "bg-green-50 text-green-700",
        purple: "bg-purple-50 text-purple-700",
        orange: "bg-orange-50 text-orange-700",
        indigo: "bg-indigo-50 text-indigo-700",
        emerald: "bg-cyan-50 text-cyan-800",
    };

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                {error}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div
                        key={card.key}
                        className={`hsja-stat-card ${card.key==="totalStudents"?"hsja-stat-featured":""}`}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="hsja-stat-label">
                                {card.title}
                            </p>

                            <div
                                className={`rounded-lg p-2 sm:p-3 ${colorClasses[card.color]}`}
                            >
                                <Icon size={21} />
                            </div>
                        </div>

                        <p className="hsja-stat-value">
                            {loading
                                ? "..."
                                : formatValue(
                                    card.key,
                                    data?.[card.key] ?? 0
                                )}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}

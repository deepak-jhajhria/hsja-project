
"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";

export type ReportDateRange = {
    from: string;
    to: string;
};

export function DateReportFilter({
    onApply,
}: {
    onApply: (range: ReportDateRange) => void;
}) {
    const [filter, setFilter] = useState("today");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");

    function getDateRange(type: string) {
        const today = new Date();
        const endDate = new Date(today);
        const startDate = new Date(today);

        if (type === "7days") {
            startDate.setDate(today.getDate() - 6);
        } else if (type === "30days") {
            startDate.setDate(today.getDate() - 29);
        }

        return {
            from: formatDate(startDate),
            to: formatDate(endDate),
        };
    }

    function formatDate(date: Date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    function handlePreset(value: string) {
        setFilter(value);

        if (value === "custom") return;

        const range = getDateRange(value);
        setFrom(range.from);
        setTo(range.to);
        onApply(range);
    }

    function handleCustomApply() {
        if (!from || !to) {
            alert("Please select both dates.");
            return;
        }

        if (from > to) {
            alert("Start date cannot be after end date.");
            return;
        }

        onApply({ from, to });
    }

    return (
        <div className="rounded-xl border bg-white p-5">
            <div className="flex items-center gap-2">
                <CalendarDays size={20} className="text-emerald-600" />
                <h3 className="font-semibold text-gray-900">
                    Date-wise Reports
                </h3>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
                {[
                    { label: "Today", value: "today" },
                    { label: "Last 7 Days", value: "7days" },
                    { label: "Last 30 Days", value: "30days" },
                    { label: "Custom Range", value: "custom" },
                ].map((option) => (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => handlePreset(option.value)}
                        className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                            filter === option.value
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            {filter === "custom" && (
                <div className="mt-5 flex flex-wrap items-end gap-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                            className="rounded-lg border px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            min={from || undefined}
                            className="rounded-lg border px-3 py-2 text-sm"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleCustomApply}
                        className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                        Apply Filter
                    </button>
                </div>
            )}
        </div>
    );
}

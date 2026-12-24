
"use client";

import { useState } from "react";
import {
    DateReportFilter,
    type ReportDateRange,
} from "@/components/admin/reports/date-report-filter";
import {
    IndianRupee,
    Wallet,
    RotateCcw,
    TrendingUp,
    Download,
} from "lucide-react";

type ReportData = {
    from: string;
    to: string;
    totalPayments: number;
    totalRefunds: number;
    totalReceived: number;
    totalRefunded: number;
    netCollection: number;
};

export function DateReportPanel() {
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const formatAmount = (amount: number) =>
        `₹${amount.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
        })}`;

    async function loadReport(range: ReportDateRange) {
        setLoading(true);
        setError("");
        setReport(null);

        try {
            const params = new URLSearchParams({
                from: range.from,
                to: range.to,
            });

            const response = await fetch(
                `/api/reports/date-wise?${params.toString()}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to load report.");
            }

            setReport(data);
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

    function exportCSV() {
        if (!report) return;

        const rows = [
            ["HSJA - Date-wise Financial Report"],
            ["From Date", report.from],
            ["To Date", report.to],
            [],
            ["Report Details", "Value"],
            ["Total Received", report.totalReceived],
            ["Total Refunded", report.totalRefunded],
            ["Net Collection", report.netCollection],
            ["Payment Count", report.totalPayments],
            ["Refund Count", report.totalRefunds],
            [
                "Total Transactions",
                report.totalPayments + report.totalRefunds,
            ],
        ];

        const csvContent = rows
            .map((row) =>
                row
                    .map((value) => {
                        const text = String(value ?? "");
                        return `"${text.replace(/"/g, '""')}"`;
                    })
                    .join(",")
            )
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `HSJA-Date-Report-${report.from}-to-${report.to}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    }

    return (
        <div className="space-y-4">
            <DateReportFilter onApply={loadReport} />

            {loading && (
                <div className="rounded-xl border bg-white p-8 text-center">
                    <p className="text-sm text-gray-500">
                        Generating report...
                    </p>
                </div>
            )}

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {report && !loading && (
                <div className="space-y-4">
                    <div className="rounded-xl border bg-white p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="font-semibold text-gray-900">
                                    Selected Period Report
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    {report.from} to {report.to}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={exportCSV}
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                            >
                                <Download size={17} />
                                Export CSV
                            </button>
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="rounded-lg border p-4">
                                <Wallet className="text-green-600" size={22} />
                                <p className="mt-3 text-sm text-gray-500">
                                    Received Payments
                                </p>
                                <p className="mt-1 text-xl font-bold text-green-700">
                                    {formatAmount(report.totalReceived)}
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    {report.totalPayments} transactions
                                </p>
                            </div>

                            <div className="rounded-lg border p-4">
                                <RotateCcw className="text-red-600" size={22} />
                                <p className="mt-3 text-sm text-gray-500">
                                    Completed Refunds
                                </p>
                                <p className="mt-1 text-xl font-bold text-red-600">
                                    {formatAmount(report.totalRefunded)}
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    {report.totalRefunds} refunds
                                </p>
                            </div>

                            <div className="rounded-lg border p-4">
                                <TrendingUp className="text-emerald-600" size={22} />
                                <p className="mt-3 text-sm text-gray-500">
                                    Net Collection
                                </p>
                                <p className="mt-1 text-xl font-bold text-emerald-700">
                                    {formatAmount(report.netCollection)}
                                </p>
                            </div>

                            <div className="rounded-lg border p-4">
                                <IndianRupee className="text-purple-600" size={22} />
                                <p className="mt-3 text-sm text-gray-500">
                                    Total Transactions
                                </p>
                                <p className="mt-1 text-xl font-bold text-gray-900">
                                    {report.totalPayments + report.totalRefunds}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

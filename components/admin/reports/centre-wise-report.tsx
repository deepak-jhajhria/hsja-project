
"use client";

import { useState } from "react";
import { DateReportFilter, type ReportDateRange } from "./date-report-filter";
import {
    Building2,
    IndianRupee,
    RefreshCcw,
    Wallet,
    Download,
} from "lucide-react";

type CentreReport = {
    branchId: string;
    centreName: string;
    centreCode: string;
    totalReceived: number;
    totalRefunded: number;
    netCollection: number;
    paymentCount: number;
    refundCount: number;
};

type ReportData = {
    centres: CentreReport[];
    totals: {
        totalReceived: number;
        totalRefunded: number;
        netCollection: number;
        totalPayments: number;
        totalRefunds: number;
    };
};

export function CentreWiseReport() {
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function loadReport(range: ReportDateRange) {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/reports/centre-wise?from=${range.from}&to=${range.to}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Report load failed.");
            }

            setReport(data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
            setReport(null);
        } finally {
            setLoading(false);
        }
    }

    function formatCurrency(amount: number) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(amount);
    }
    function exportCSV() {
        if (!report) return;

        const headers = [
            "Centre Name",
            "Centre Code",
            "Total Received",
            "Total Refunded",
            "Net Collection",
            "Payment Count",
            "Refund Count",
        ];

        const rows = report.centres.map((centre) => [
            centre.centreName,
            centre.centreCode,
            centre.totalReceived,
            centre.totalRefunded,
            centre.netCollection,
            centre.paymentCount,
            centre.refundCount,
        ]);

        const escapeCSV = (value: string | number) =>
            `"${String(value).replace(/"/g, '""')}"`;

        const csvContent = [
            headers,
            ...rows,
            [
                "TOTAL",
                "",
                report.totals.totalReceived,
                report.totals.totalRefunded,
                report.totals.netCollection,
                report.totals.totalPayments,
                report.totals.totalRefunds,
            ],
        ]
            .map((row) => row.map(escapeCSV).join(","))
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `HSJA-Centre-Report-${new Date().toISOString().slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    }
    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                        Centre-wise Collection Report
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Har training centre ki fees collection aur refund details.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={exportCSV}
                    disabled={!report || loading}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Download className="h-4 w-4" />
                    Export CSV
                </button>
            </div>

            <DateReportFilter onApply={loadReport} />

            {loading && (
                <div className="rounded-xl border bg-white p-8 text-center text-sm text-gray-500">
                    Loading centre report...
                </div>
            )}

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {report && !loading && (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-xl border bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Total Received
                                </p>
                                <IndianRupee className="h-5 w-5 text-green-600" />
                            </div>
                            <p className="mt-3 text-2xl font-bold text-gray-900">
                                {formatCurrency(report.totals.totalReceived)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                {report.totals.totalPayments} payments
                            </p>
                        </div>

                        <div className="rounded-xl border bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Total Refunded
                                </p>
                                <RefreshCcw className="h-5 w-5 text-orange-600" />
                            </div>
                            <p className="mt-3 text-2xl font-bold text-gray-900">
                                {formatCurrency(report.totals.totalRefunded)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                {report.totals.totalRefunds} refunds
                            </p>
                        </div>

                        <div className="rounded-xl border bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Net Collection
                                </p>
                                <Wallet className="h-5 w-5 text-emerald-600" />
                            </div>
                            <p className="mt-3 text-2xl font-bold text-gray-900">
                                {formatCurrency(report.totals.netCollection)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                After refunds
                            </p>
                        </div>

                        <div className="rounded-xl border bg-white p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500">
                                    Active Centres
                                </p>
                                <Building2 className="h-5 w-5 text-purple-600" />
                            </div>
                            <p className="mt-3 text-2xl font-bold text-gray-900">
                                {report.centres.length}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                Included in report
                            </p>
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border bg-white">
                        <div className="border-b px-5 py-4">
                            <h3 className="font-semibold text-gray-900">
                                Training Centre Details
                            </h3>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                    <tr>
                                        <th className="px-5 py-3">Centre</th>
                                        <th className="px-5 py-3">Received</th>
                                        <th className="px-5 py-3">Refunded</th>
                                        <th className="px-5 py-3">Net Collection</th>
                                        <th className="px-5 py-3">Payments</th>
                                        <th className="px-5 py-3">Refunds</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y">
                                    {report.centres.map((centre) => (
                                        <tr key={centre.branchId}>
                                            <td className="px-5 py-4">
                                                <p className="font-medium text-gray-900">
                                                    {centre.centreName}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {centre.centreCode}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 text-green-700">
                                                {formatCurrency(centre.totalReceived)}
                                            </td>
                                            <td className="px-5 py-4 text-orange-600">
                                                {formatCurrency(centre.totalRefunded)}
                                            </td>
                                            <td className="px-5 py-4 font-semibold text-gray-900">
                                                {formatCurrency(centre.netCollection)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {centre.paymentCount}
                                            </td>
                                            <td className="px-5 py-4">
                                                {centre.refundCount}
                                            </td>
                                        </tr>
                                    ))}

                                    {report.centres.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-5 py-10 text-center text-gray-500"
                                            >
                                                No active training centres found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>

                                <tfoot className="border-t bg-gray-50 font-semibold">
                                    <tr>
                                        <td className="px-5 py-4">Total</td>
                                        <td className="px-5 py-4">
                                            {formatCurrency(report.totals.totalReceived)}
                                        </td>
                                        <td className="px-5 py-4">
                                            {formatCurrency(report.totals.totalRefunded)}
                                        </td>
                                        <td className="px-5 py-4">
                                            {formatCurrency(report.totals.netCollection)}
                                        </td>
                                        <td className="px-5 py-4">
                                            {report.totals.totalPayments}
                                        </td>
                                        <td className="px-5 py-4">
                                            {report.totals.totalRefunds}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

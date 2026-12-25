
"use client";

import { useEffect, useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";

type MonthData = {
    key: string;
    month: string;
    received: number;
    refunded: number;
    netCollection: number;
};

type ReportData = {
    months: MonthData[];
    totals: {
        received: number;
        refunded: number;
        netCollection: number;
    };
};

export function MonthlyCollectionChart() {
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadReport() {
            try {
                const response = await fetch(
                    "/api/admin/dashboard/monthly-collection"
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || "Unable to load monthly report."
                    );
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

        loadReport();
    }, []);

    const formatAmount = (value: number) =>
        `₹${value.toLocaleString("en-IN")}`;

    return (
        <div className="hsja-card min-w-0 p-3 sm:p-5">
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                    Monthly Collection
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Last 6 months payment and refund overview.
                </p>
            </div>

            {loading && (
                <div className="flex h-72 items-center justify-center text-sm text-gray-500">
                    Loading chart...
                </div>
            )}

            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {report && !loading && (
                <>
                    <div className="mb-5 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-lg bg-green-50 p-3">
                            <p className="text-xs text-gray-500">
                                Total Received
                            </p>
                            <p className="mt-1 font-bold text-green-700">
                                {formatAmount(report.totals.received)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-red-50 p-3">
                            <p className="text-xs text-gray-500">
                                Total Refunded
                            </p>
                            <p className="mt-1 font-bold text-red-700">
                                {formatAmount(report.totals.refunded)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-emerald-50 p-3">
                            <p className="text-xs text-gray-500">
                                Net Collection
                            </p>
                            <p className="mt-1 font-bold text-emerald-700">
                                {formatAmount(report.totals.netCollection)}
                            </p>
                        </div>
                    </div>

                    <div className="h-56 min-w-0 w-full sm:h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={report.months}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: 0,
                                    bottom: 5,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 10 }}
                                />

                                <YAxis
                                    tickFormatter={(value) =>
                                        `₹${value}`
                                    }
                                    tick={{ fontSize: 10 }}
                                />

                                <Tooltip
                                    formatter={(value) =>
                                        formatAmount(Number(value))
                                    }
                                />

                                <Legend />

                                <Bar
                                    dataKey="received"
                                    name="Received"
                                    fill="#315DE8"
                                    radius={[4, 4, 0, 0]}
                                />

                                <Bar
                                    dataKey="refunded"
                                    name="Refunded"
                                    fill="#F16D91"
                                    radius={[4, 4, 0, 0]}
                                />

                                <Bar
                                    dataKey="netCollection"
                                    name="Net Collection"
                                    fill="#14B8C8"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}
        </div>
    );
}

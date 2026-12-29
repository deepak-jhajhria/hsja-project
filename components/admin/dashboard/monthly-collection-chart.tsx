"use client";

import { IndianRupee, ReceiptText, RefreshCcw } from "lucide-react";
import { AnalyticsChart } from "@/components/shared/analytics-chart";
import { AdminSectionHeading } from "./section-heading";
import { useApiQuery } from "@/hooks/use-api-query";
import { queryKeys } from "@/lib/query-keys";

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

const formatAmount = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export function MonthlyCollectionChart() {
  const { data: report, isLoading, error } = useApiQuery<ReportData>(
    queryKeys.dashboard.monthlyCollection(),
    "/api/admin/dashboard/monthly-collection",
  );

  const totals = [
    { label: "Total received", value: report?.totals.received ?? 0, icon: IndianRupee, tone: "text-emerald-700 bg-emerald-50" },
    { label: "Total refunded", value: report?.totals.refunded ?? 0, icon: RefreshCcw, tone: "text-rose-700 bg-rose-50" },
    { label: "Net collection", value: report?.totals.netCollection ?? 0, icon: ReceiptText, tone: "text-primary bg-primary/5" },
  ];

  return (
    <section className="hsja-card min-w-0 space-y-4 p-3 sm:p-5">
      <AdminSectionHeading
        title="Monthly collection"
        description="Last 6 months payment and refund overview."
        icon={IndianRupee}
      />
      {error ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error.message}</p> : null}
      {report ? (
        <div className="grid min-w-0 gap-3 sm:grid-cols-3">
          {totals.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="flex min-w-0 items-center gap-3 rounded-xl border p-3">
              <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${tone}`}><Icon aria-hidden="true" className="size-4" /></span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="break-words text-base font-bold tabular-nums">{formatAmount(value)}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <AnalyticsChart
        label="Monthly payments and refunds"
        categoryKey="month"
        data={report?.months ?? []}
        series={[
          { dataKey: "received", label: "Received", color: "var(--chart-1)" },
          { dataKey: "refunded", label: "Refunded", color: "var(--chart-2)" },
          { dataKey: "netCollection", label: "Net collection", color: "var(--chart-3)" },
        ]}
        type="bar"
        height={300}
        loading={isLoading}
        error={error?.message}
        formatValue={formatAmount}
      />
    </section>
  );
}

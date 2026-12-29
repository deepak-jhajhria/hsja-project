"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";

export type AnalyticsChartSeries = {
  dataKey: string;
  label: string;
  color: string;
};

export type AnalyticsChartProps<TData extends object> = {
  data: TData[];
  categoryKey: keyof TData & string;
  series: AnalyticsChartSeries[];
  type?: "bar" | "line" | "area";
  label: string;
  height?: number;
  loading?: boolean;
  error?: string;
  emptyMessage?: string;
  formatValue?: (value: number) => string;
};

export function AnalyticsChart<TData extends object>({
  data,
  categoryKey,
  series,
  type = "line",
  label,
  height = 300,
  loading = false,
  error,
  emptyMessage = "No chart data is available yet.",
  formatValue,
}: AnalyticsChartProps<TData>) {
  if (loading) {
    return <div className="flex min-w-0 items-center justify-center" style={{ minHeight: height }}><LoadingState label={`Loading ${label}`} /></div>;
  }

  if (error) {
    return <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>;
  }

  if (!data.length || !series.length) {
    return <EmptyState title={emptyMessage} />;
  }

  const axisFormatter = formatValue
    ? (value: string | number) => formatValue(Number(value))
    : undefined;

  return (
    <div role="img" aria-label={label} className="w-full min-w-0" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        {type === "bar" ? (
          <BarChart data={data} barGap={6} barCategoryGap="20%" margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={(row: TData) => row[categoryKey]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={axisFormatter} width={64} />
            <Tooltip contentStyle={{ borderRadius: 12, borderColor: "var(--border)", backgroundColor: "var(--popover)", color: "var(--popover-foreground)", boxShadow: "var(--hsja-card-shadow, 0 8px 24px rgba(15, 23, 42, .10))" }} labelStyle={{ color: "var(--popover-foreground)", fontWeight: 700 }} formatter={(value) => formatValue ? formatValue(Number(value)) : String(value ?? "")} />
            {series.length > 1 ? <Legend iconType="circle" wrapperStyle={{ paddingTop: 12, color: "var(--muted-foreground)", fontSize: 12 }} /> : null}
            {series.map((item) => <Bar key={item.dataKey} dataKey={item.dataKey} name={item.label} fill={item.color} radius={[4, 4, 0, 0]} maxBarSize={48} />)}
          </BarChart>
        ) : type === "area" ? (
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={(row: TData) => row[categoryKey]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={axisFormatter} width={64} />
            <Tooltip contentStyle={{ borderRadius: 12, borderColor: "var(--border)", backgroundColor: "var(--popover)", color: "var(--popover-foreground)", boxShadow: "var(--hsja-card-shadow, 0 8px 24px rgba(15, 23, 42, .10))" }} labelStyle={{ color: "var(--popover-foreground)", fontWeight: 700 }} formatter={(value) => formatValue ? formatValue(Number(value)) : String(value ?? "")} />
            {series.length > 1 ? <Legend iconType="circle" wrapperStyle={{ paddingTop: 12, color: "var(--muted-foreground)", fontSize: 12 }} /> : null}
            {series.map((item) => <Area key={item.dataKey} type="monotone" dataKey={item.dataKey} name={item.label} stroke={item.color} fill={item.color} fillOpacity={0.16} strokeWidth={2} />)}
          </AreaChart>
        ) : (
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey={(row: TData) => row[categoryKey]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={axisFormatter} width={64} />
            <Tooltip contentStyle={{ borderRadius: 12, borderColor: "var(--border)", backgroundColor: "var(--popover)", color: "var(--popover-foreground)", boxShadow: "var(--hsja-card-shadow, 0 8px 24px rgba(15, 23, 42, .10))" }} labelStyle={{ color: "var(--popover-foreground)", fontWeight: 700 }} formatter={(value) => formatValue ? formatValue(Number(value)) : String(value ?? "")} />
            {series.length > 1 ? <Legend iconType="circle" wrapperStyle={{ paddingTop: 12, color: "var(--muted-foreground)", fontSize: 12 }} /> : null}
            {series.map((item) => <Line key={item.dataKey} type="monotone" dataKey={item.dataKey} name={item.label} stroke={item.color} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />)}
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

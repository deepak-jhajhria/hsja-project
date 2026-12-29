"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";

type Kind = "centre" | "admissions" | "payments" | "refunds";
type Row = { id: string; name: string; status: string } & Partial<Record<"code" | "reference" | "course" | "centre" | "receipt" | "method" | "reason" | "date", string>> & Partial<Record<"students" | "admissions" | "received" | "refunded" | "net" | "amount", number>>;
type Field = { key: keyof Row; label: string; format?: "money" | "date" };
const fields: Record<Kind, Field[]> = {
  centre: [{ key: "name", label: "Centre" }, { key: "code", label: "Code" }, { key: "students", label: "Students" }, { key: "admissions", label: "Admissions" }, { key: "received", label: "Fees received", format: "money" }, { key: "refunded", label: "Refunds", format: "money" }, { key: "net", label: "Net collection", format: "money" }],
  admissions: [{ key: "name", label: "Student" }, { key: "reference", label: "Admission no." }, { key: "course", label: "Course" }, { key: "centre", label: "Training centre" }, { key: "date", label: "Admission date", format: "date" }],
  payments: [{ key: "name", label: "Student" }, { key: "reference", label: "Receipt no." }, { key: "course", label: "Course" }, { key: "amount", label: "Amount", format: "money" }, { key: "method", label: "Method" }, { key: "date", label: "Payment date", format: "date" }],
  refunds: [{ key: "name", label: "Student" }, { key: "reference", label: "Refund no." }, { key: "receipt", label: "Original receipt" }, { key: "amount", label: "Amount", format: "money" }, { key: "reason", label: "Reason" }, { key: "date", label: "Request date", format: "date" }],
};

function display(row: Row, field: Field) {
  const value = row[field.key];
  if (value === undefined || value === "") return "—";
  if (field.format === "money") return "₹" + Number(value).toLocaleString("en-IN");
  if (field.format === "date") return new Date(String(value)).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
  return String(value);
}

export function DashboardRecordsTable({ kind, label, emptyMessage, rows }: { kind: Kind; label: string; emptyMessage: string; rows: Row[] }) {
  const [status, setStatus] = useState("");
  const options = useMemo(() => Array.from(new Set(rows.map((row) => row.status))).sort(), [rows]);
  const data = useMemo(() => status ? rows.filter((row) => row.status === status) : rows, [rows, status]);
  const columns = useMemo<ColumnDef<Row>[]>(() => [
    ...fields[kind].map((field): ColumnDef<Row> => ({
      accessorKey: field.key,
      header: field.label,
      cell: ({ row }) => <span className="block max-w-64 whitespace-normal break-words leading-relaxed">{display(row.original, field)}</span>,
    })),
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  ], [kind]);

  return (
    <DataTable
      columns={columns}
      data={data}
      label={label}
      emptyMessage={emptyMessage}
      getRowId={(row) => row.id}
      pageSize={kind === "centre" ? 10 : 5}
      pageSizeOptions={kind === "centre" ? [10, 25, 50] : [5]}
      mobileCardBreakpoint="lg"
      searchPlaceholder={kind === "centre" ? "Search centres..." : "Search " + kind + "..."}
      filters={<label className="flex min-w-0 items-center gap-2 whitespace-nowrap"><span>Status</span><select aria-label={label + " status"} className="rounded-lg border bg-background px-3 py-2" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{options.map((option) => <option key={option} value={option}>{option.replaceAll("_", " ")}</option>)}</select></label>}
      onResetFilters={status ? () => setStatus("") : undefined}
      mobileCard={(row) => (
        <article className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="min-w-0 break-words font-semibold">{row.name}</h3><StatusBadge status={row.status} /></div>
          <dl className="grid min-w-0 grid-cols-2 gap-3 border-t pt-3 text-sm">
            {fields[kind].slice(1).map((field) => <div key={field.key} className="min-w-0"><dt className="text-xs leading-relaxed text-muted-foreground">{field.label}</dt><dd className="mt-1 break-words leading-relaxed font-medium">{display(row, field)}</dd></div>)}
          </dl>
        </article>
      )}
    />
  );
}

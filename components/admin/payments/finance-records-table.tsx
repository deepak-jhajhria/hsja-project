"use client";
import { useMemo, useState, type ReactNode, type ComponentProps } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { PaymentReceiptButton } from "./payment-receipt-button";
import { RefundActions } from "./refund-actions";

type Base = { id: string; reference: string; name: string; course: string; amount: number; date: string; status: string; recordedBy: string };
type PaymentRow = Base & { method: string; receipt: ComponentProps<typeof PaymentReceiptButton>["payment"] | null };
type RefundRow = Base & { receiptNumber: string; reason: string; transaction: string };
type Field<T> = { key: keyof T & string; label: string; format?: "money" | "date" };
const common = [{ key: "reference", label: "Reference" }, { key: "name", label: "Student" }, { key: "course", label: "Course" }] as const;
const paymentFields: Field<PaymentRow>[] = [...common, { key: "amount", label: "Amount", format: "money" }, { key: "method", label: "Method" }, { key: "date", label: "Payment date", format: "date" }, { key: "recordedBy", label: "Recorded by" }];
const refundFields: Field<RefundRow>[] = [...common, { key: "receiptNumber", label: "Payment receipt" }, { key: "amount", label: "Refund amount", format: "money" }, { key: "reason", label: "Reason" }, { key: "date", label: "Request date", format: "date" }, { key: "transaction", label: "Transaction reference" }, { key: "recordedBy", label: "Recorded by" }];
function display<T>(row: T, field: Field<T>) {
  const value = row[field.key];
  if (value == null || value === "") return "—";
  if (field.format === "money") return "₹" + Number(value).toLocaleString("en-IN");
  if (field.format === "date") return new Date(String(value)).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
  return String(value);
}
function Records<T extends Base>({ rows, fields, label, action }: { rows: T[]; fields: Field<T>[]; label: string; action: (row: T) => ReactNode }) {
  const [status, setStatus] = useState("");
  const options = useMemo(() => Array.from(new Set(rows.map(r => r.status))).sort(), [rows]);
  const data = useMemo(() => status ? rows.filter(r => r.status === status) : rows, [rows, status]);
  const columns = useMemo<ColumnDef<T>[]>(() => [
    ...fields.map((field): ColumnDef<T> => ({ accessorKey: field.key, header: field.label, cell: ({ row }) => <span className="block max-w-64 whitespace-normal break-words">{display(row.original, field)}</span> })),
    { accessorKey: "status", header: "Status", cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    { id: "action", header: "Actions", enableSorting: false, cell: ({ row }) => action(row.original) },
  ], [fields, action]);
  return <DataTable columns={columns} data={data} label={label} getRowId={r => r.id} searchPlaceholder={"Search " + label.toLowerCase() + "..."} mobileCardBreakpoint="lg"
    filters={<label className="flex items-center gap-2 whitespace-nowrap"><span>Status</span><select aria-label={label + " status"} className="h-10 rounded-lg border bg-background px-3" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{options.map(s => <option key={s} value={s}>{s}</option>)}</select></label>}
    onResetFilters={status ? () => setStatus("") : undefined}
    mobileCard={r => <article className="min-w-0 space-y-3"><div className="flex flex-wrap items-start justify-between gap-2"><h3 className="break-words font-semibold">{r.name}</h3><StatusBadge status={r.status} /></div><dl className="grid grid-cols-2 gap-3 border-t pt-3 text-sm">{fields.filter(f => f.key !== "name").map(f => <div key={f.key} className="min-w-0"><dt className="text-xs text-muted-foreground">{f.label}</dt><dd className="mt-1 break-words">{display(r,f)}</dd></div>)}</dl><div className="border-t pt-3">{action(r)}</div></article>} />;
}
const paymentAction = (r: PaymentRow) => r.receipt ? <PaymentReceiptButton payment={r.receipt} /> : <span>—</span>;
const refundAction = (r: RefundRow) => <RefundActions refundId={r.id} status={r.status} />;
export function PaymentRecordsTable({rows}: {rows: PaymentRow[]}) { return <Records rows={rows} fields={paymentFields} label="Payment records" action={paymentAction} />; }
export function RefundRecordsTable({rows}: {rows: RefundRow[]}) { return <Records rows={rows} fields={refundFields} label="Refund records" action={refundAction} />; }

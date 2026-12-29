"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { EditBatchForm } from "@/components/admin/batches/edit-batch-form";

export type BatchTableRow = {
  id: string;
  name: string;
  code: string;
  course: string;
  centre: string;
  startDate: string;
  capacity: number | null;
  status: "UPCOMING" | "RUNNING" | "COMPLETED" | "CANCELLED";
  endDate: string | null;
};

const statusVariant = (status: BatchTableRow["status"]) => status === "RUNNING" ? "success" : status === "CANCELLED" ? "destructive" : status === "COMPLETED" ? "secondary" : "warning";
const columns: ColumnDef<BatchTableRow>[] = [
  { accessorKey: "code", header: "Batch code" },
  { accessorKey: "name", header: "Batch name" },
  { accessorKey: "course", header: "Course" },
  { accessorKey: "centre", header: "Training centre" },
  { accessorKey: "startDate", header: "Start date" },
  { accessorKey: "capacity", header: "Capacity", cell: ({ getValue }) => getValue<number | null>() ?? "Unlimited" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge> },
  { id: "actions", header: "Actions", enableSorting: false, cell: ({ row }) => <EditBatchForm batch={{ id: row.original.id, name: row.original.name, code: row.original.code, startDate: row.original.startDate, endDate: row.original.endDate, capacity: row.original.capacity, status: row.original.status }} /> },
];

export function BatchesDataTable({ batches }: { batches: BatchTableRow[] }) {
  const [status, setStatus] = useState<"ALL" | BatchTableRow["status"]>("ALL");
  const data = status === "ALL" ? batches : batches.filter((batch) => batch.status === status);

  return (
    <DataTable
      columns={columns}
      data={data}
      getRowId={(batch) => batch.id}
      label="Course batches"
      searchPlaceholder="Search batches by name, code, course or centre..."
      emptyMessage="No batches match your search."
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
      filters={
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Status</span>
          <select aria-label="Filter batches by status" className="h-9 rounded-md border border-input bg-background px-2" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
            <option value="ALL">All statuses</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="RUNNING">Running</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
      }
      onResetFilters={() => setStatus("ALL")}
      mobileCard={(batch) => (
        <article className="grid min-w-0 gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><p className="break-words font-semibold">{batch.name}</p><p className="text-xs text-muted-foreground">{batch.code}</p></div>
            <Badge variant={statusVariant(batch.status)}>{batch.status}</Badge>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs text-muted-foreground">Course</dt><dd className="break-words">{batch.course}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Centre</dt><dd className="break-words">{batch.centre}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Starts</dt><dd>{batch.startDate}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Capacity</dt><dd>{batch.capacity ?? "Unlimited"}</dd></div>
          </dl>
          <div className="flex justify-end border-t pt-3"><EditBatchForm batch={{ id: batch.id, name: batch.name, code: batch.code, startDate: batch.startDate, endDate: batch.endDate, capacity: batch.capacity, status: batch.status }} /></div>
        </article>
      )}
    />
  );
}

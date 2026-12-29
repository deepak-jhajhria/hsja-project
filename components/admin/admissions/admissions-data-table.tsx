"use client";

import { useState, type ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { EditAdmissionForm } from "@/components/admin/admissions/edit-admission-form";

export type AdmissionTableRow = {
  id: string;
  admissionNumber: string;
  student: string;
  course: string;
  batch: string;
  branch: string;
  admissionDate: string;
  courseFee: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "DROPPED";
  remarks: string | null;
};

const statusVariant = (status: AdmissionTableRow["status"]) => {
  if (status === "CONFIRMED" || status === "COMPLETED") return "success";
  if (status === "PENDING") return "warning";
  if (status === "CANCELLED") return "destructive";
  return "secondary";
};

const columns: ColumnDef<AdmissionTableRow>[] = [
  { accessorKey: "admissionNumber", header: "Admission No." },
  { accessorKey: "student", header: "Student" },
  { accessorKey: "course", header: "Course" },
  { accessorKey: "batch", header: "Batch" },
  { accessorKey: "branch", header: "Training Centre" },
  { accessorKey: "admissionDate", header: "Date" },
  {
    accessorKey: "courseFee",
    header: "Fee",
    cell: ({ row }) => `₹${Number(row.original.courseFee).toLocaleString("en-IN")}`,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge>,
  },
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => (
      <EditAdmissionForm
        admission={{ id: row.original.id, status: row.original.status, remarks: row.original.remarks }}
      />
    ),
  },
];

function AdmissionMobileCard({ admission }: { admission: AdmissionTableRow }): ReactNode {
  return (
    <article className="grid min-w-0 gap-3">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words font-semibold text-foreground">{admission.student}</p>
          <p className="mt-1 text-xs text-muted-foreground">{admission.admissionNumber}</p>
        </div>
        <Badge variant={statusVariant(admission.status)}>{admission.status}</Badge>
      </div>
      <dl className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Course</dt><dd className="break-words">{admission.course}</dd></div>
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Batch</dt><dd className="break-words">{admission.batch}</dd></div>
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Training centre</dt><dd className="break-words">{admission.branch}</dd></div>
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Admission date</dt><dd>{admission.admissionDate}</dd></div>
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Course fee</dt><dd>₹{Number(admission.courseFee).toLocaleString("en-IN")}</dd></div>
      </dl>
      <div className="flex justify-end border-t pt-3">
        <EditAdmissionForm admission={{ id: admission.id, status: admission.status, remarks: admission.remarks }} />
      </div>
    </article>
  );
}

export function AdmissionsDataTable({ admissions }: { admissions: AdmissionTableRow[] }) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | AdmissionTableRow["status"]>("ALL");
  const filteredAdmissions = statusFilter === "ALL"
    ? admissions
    : admissions.filter((admission) => admission.status === statusFilter);

  return (
    <DataTable
      columns={columns}
      data={filteredAdmissions}
      getRowId={(admission) => admission.id}
      label="Student admissions"
      searchPlaceholder="Search admissions by student, number, course or centre..."
      emptyMessage="No admissions match your search."
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
      filters={
        <label className="flex items-center gap-2 text-sm">
          <span className="shrink-0 text-muted-foreground">Status</span>
          <select
            aria-label="Filter admissions by status"
            className="h-9 min-w-32 rounded-md border border-input bg-background px-2 text-foreground"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
          >
            <option value="ALL">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="DROPPED">Dropped</option>
          </select>
        </label>
      }
      onResetFilters={() => setStatusFilter("ALL")}
      mobileCard={(admission) => <AdmissionMobileCard admission={admission} />}
    />
  );
}

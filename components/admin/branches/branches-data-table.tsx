"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { EditBranchForm } from "@/components/admin/branches/edit-branch-form";

export type BranchTableRow = {
  id: string;
  name: string;
  code: string;
  type: "HEAD_OFFICE" | "TRAINING_CENTRE";
  status: "ACTIVE" | "INACTIVE";
  city: string | null;
  district: string | null;
  state: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  postalCode: string | null;
};

const columns: ColumnDef<BranchTableRow>[] = [
  { accessorKey: "name", header: "Centre name" },
  { accessorKey: "code", header: "Centre code" },
  { accessorKey: "city", header: "City", cell: ({ getValue }) => String(getValue() || "—") },
  { accessorKey: "phone", header: "Phone", cell: ({ getValue }) => String(getValue() || "—") },
  { accessorKey: "type", header: "Type", cell: ({ row }) => row.original.type === "HEAD_OFFICE" ? "Head office" : "Training centre" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={row.original.status === "ACTIVE" ? "success" : "secondary"}>{row.original.status}</Badge> },
  { id: "actions", header: "Actions", enableSorting: false, cell: ({ row }) => <EditBranchForm branch={row.original} /> },
];

export function BranchesDataTable({ branches }: { branches: BranchTableRow[] }) {
  const [status, setStatus] = useState<"ALL" | BranchTableRow["status"]>("ALL");
  const data = status === "ALL" ? branches : branches.filter((branch) => branch.status === status);

  return (
    <DataTable
      columns={columns}
      data={data}
      getRowId={(branch) => branch.id}
      label="Training centres"
      searchPlaceholder="Search centres by name, code, city or phone..."
      emptyMessage="No training centres match your search."
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
      filters={
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Status</span>
          <select aria-label="Filter training centres by status" className="h-9 rounded-md border border-input bg-background px-2" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </label>
      }
      onResetFilters={() => setStatus("ALL")}
      mobileCard={(branch) => (
        <article className="grid min-w-0 gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><p className="break-words font-semibold">{branch.name}</p><p className="text-xs text-muted-foreground">{branch.code} · {branch.type === "HEAD_OFFICE" ? "Head office" : "Training centre"}</p></div>
            <Badge variant={branch.status === "ACTIVE" ? "success" : "secondary"}>{branch.status}</Badge>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs text-muted-foreground">City</dt><dd className="break-words">{branch.city || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Phone</dt><dd className="break-words">{branch.phone || "—"}</dd></div>
          </dl>
          <div className="flex justify-end border-t pt-3"><EditBranchForm branch={branch} /></div>
        </article>
      )}
    />
  );
}

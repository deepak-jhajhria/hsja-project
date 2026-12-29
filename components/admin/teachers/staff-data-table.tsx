"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { EditStaffForm } from "@/components/admin/teachers/edit-staff-form";

type StaffRole = "TEACHER" | "BRANCH_ADMIN" | "STAFF";
type StaffStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";
type BranchOption = { id: string; name: string; code: string };
export type StaffTableRow = {
  id: string;
  membershipId: string;
  name: string;
  email: string;
  phone: string;
  branchId: string;
  branchName: string;
  role: StaffRole;
  status: StaffStatus;
};

const statusVariant = (status: StaffStatus) => status === "ACTIVE" ? "success" : status === "SUSPENDED" ? "warning" : "secondary";
const roleLabel = (role: StaffRole) => role === "BRANCH_ADMIN" ? "Branch admin" : role === "TEACHER" ? "Teacher" : "Staff";

export function StaffDataTable({ staff, branches }: { staff: StaffTableRow[]; branches: BranchOption[] }) {
  const [status, setStatus] = useState<"ALL" | StaffStatus>("ALL");
  const [role, setRole] = useState<"ALL" | StaffRole>("ALL");
  const data = staff.filter((person) => (status === "ALL" || person.status === status) && (role === "ALL" || person.role === role));
  const columns: ColumnDef<StaffTableRow>[] = [
    { accessorKey: "name", header: "Name" },
    { accessorKey: "email", header: "Email", cell: ({ getValue }) => String(getValue() || "—") },
    { accessorKey: "phone", header: "Phone", cell: ({ getValue }) => String(getValue() || "—") },
    { accessorKey: "branchName", header: "Training centre" },
    { accessorKey: "role", header: "Role", cell: ({ row }) => roleLabel(row.original.role) },
    { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge> },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => <EditStaffForm staff={{ id: row.original.id, membershipId: row.original.membershipId, name: row.original.name, email: row.original.email, phone: row.original.phone, branchId: row.original.branchId, role: row.original.role, status: row.original.status }} branches={branches} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      getRowId={(person) => person.membershipId}
      label="Teachers and staff"
      searchPlaceholder="Search staff by name, email, phone or centre..."
      emptyMessage="No staff members match your search."
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
      filters={
        <>
          <label className="flex items-center gap-2 text-sm"><span className="text-muted-foreground">Role</span><select aria-label="Filter staff by role" className="h-9 rounded-md border border-input bg-background px-2" value={role} onChange={(event) => setRole(event.target.value as typeof role)}><option value="ALL">All roles</option><option value="TEACHER">Teacher</option><option value="BRANCH_ADMIN">Branch admin</option><option value="STAFF">Staff</option></select></label>
          <label className="flex items-center gap-2 text-sm"><span className="text-muted-foreground">Status</span><select aria-label="Filter staff by status" className="h-9 rounded-md border border-input bg-background px-2" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="SUSPENDED">Suspended</option></select></label>
        </>
      }
      onResetFilters={() => { setRole("ALL"); setStatus("ALL"); }}
      mobileCard={(person) => (
        <article className="grid min-w-0 gap-3">
          <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words font-semibold">{person.name}</p><p className="break-all text-xs text-muted-foreground">{person.email || "No email"}</p></div><Badge variant={statusVariant(person.status)}>{person.status}</Badge></div>
          <dl className="grid grid-cols-2 gap-3 text-sm"><div><dt className="text-xs text-muted-foreground">Phone</dt><dd>{person.phone || "—"}</dd></div><div><dt className="text-xs text-muted-foreground">Centre</dt><dd className="break-words">{person.branchName}</dd></div><div><dt className="text-xs text-muted-foreground">Role</dt><dd>{roleLabel(person.role)}</dd></div></dl>
          <div className="flex justify-end border-t pt-3"><EditStaffForm staff={{ id: person.id, membershipId: person.membershipId, name: person.name, email: person.email, phone: person.phone, branchId: person.branchId, role: person.role, status: person.status }} branches={branches} /></div>
        </article>
      )}
    />
  );
}

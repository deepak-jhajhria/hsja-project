"use client";

import { useState, type ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { EditStudentForm } from "@/components/admin/students/edit-student-form";

type StudentEditData = {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  fatherName: string;
  motherName: string;
  address: string;
  city: string;
  district: string;
  state: string;
  postalCode: string;
  qualification: string;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
};

export type StudentTableRow = {
  id: string;
  admissionNo: string;
  name: string;
  phone: string;
  email: string;
  qualification: string;
  admissionCount: number;
  status: StudentEditData["status"];
  edit: StudentEditData;
};

const statusVariant = (status: StudentTableRow["status"]) => {
  if (status === "ACTIVE") return "success";
  if (status === "SUSPENDED") return "destructive";
  return "secondary";
};

const columns: ColumnDef<StudentTableRow>[] = [
  { accessorKey: "admissionNo", header: "Admission No." },
  { accessorKey: "name", header: "Student name" },
  { accessorKey: "phone", header: "Phone", cell: ({ getValue }) => String(getValue() || "—") },
  { accessorKey: "email", header: "Email", cell: ({ getValue }) => String(getValue() || "—") },
  { accessorKey: "qualification", header: "Qualification", cell: ({ getValue }) => String(getValue() || "—") },
  { accessorKey: "admissionCount", header: "Courses" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={statusVariant(row.original.status)}>{row.original.status}</Badge>,
  },
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: ({ row }) => <EditStudentForm student={row.original.edit} />,
  },
];

function StudentMobileCard({ student }: { student: StudentTableRow }): ReactNode {
  return (
    <article className="grid min-w-0 gap-3">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="break-words font-semibold text-foreground">{student.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{student.admissionNo}</p>
        </div>
        <Badge variant={statusVariant(student.status)}>{student.status}</Badge>
      </div>
      <dl className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Phone</dt><dd className="break-words">{student.phone || "—"}</dd></div>
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Email</dt><dd className="break-all">{student.email || "—"}</dd></div>
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Qualification</dt><dd className="break-words">{student.qualification || "—"}</dd></div>
        <div className="min-w-0"><dt className="text-xs text-muted-foreground">Courses</dt><dd>{student.admissionCount}</dd></div>
      </dl>
      <div className="flex justify-end border-t pt-3"><EditStudentForm student={student.edit} /></div>
    </article>
  );
}

export function StudentsDataTable({ students }: { students: StudentTableRow[] }) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | StudentTableRow["status"]>("ALL");
  const filteredStudents = statusFilter === "ALL"
    ? students
    : students.filter((student) => student.status === statusFilter);

  return (
    <DataTable
      columns={columns}
      data={filteredStudents}
      getRowId={(student) => student.id}
      label="Registered students"
      searchPlaceholder="Search students by name, admission number, phone or email..."
      emptyMessage="No students match your search."
      pageSize={10}
      pageSizeOptions={[10, 25, 50]}
      filters={
        <label className="flex items-center gap-2 text-sm">
          <span className="shrink-0 text-muted-foreground">Status</span>
          <select
            aria-label="Filter students by status"
            className="h-9 min-w-32 rounded-md border border-input bg-background px-2 text-foreground"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </label>
      }
      onResetFilters={() => setStatusFilter("ALL")}
      mobileCard={(student) => <StudentMobileCard student={student} />}
    />
  );
}

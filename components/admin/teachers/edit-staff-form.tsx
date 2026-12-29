"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  FormField,
  Input,
  SelectField,
} from "@/components/ui";

type Branch = { id: string; name: string; code: string };
type Staff = {
  id: string;
  membershipId: string;
  name: string;
  email: string;
  phone: string;
  branchId: string;
  role: "TEACHER" | "BRANCH_ADMIN" | "STAFF";
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
};

const roleOptions = [
  { value: "TEACHER", label: "Teacher" },
  { value: "BRANCH_ADMIN", label: "Branch Admin" },
  { value: "STAFF", label: "Staff" },
];

const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
];

export function EditStaffForm({ staff, branches }: { staff: Staff; branches: Branch[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: staff.name,
    email: staff.email,
    phone: staff.phone,
    branchId: staff.branchId,
    role: staff.role,
    status: staff.status,
  });

  function resetForm() {
    setForm({
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      branchId: staff.branchId,
      role: staff.role,
      status: staff.status,
    });
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/staff/" + staff.membershipId, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to update staff.");
      setOpen(false);
      router.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" size="sm" variant="outline" onClick={resetForm}>Edit</Button>} />
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit staff</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
          <FormField id="staff-name" label="Full name">
            <Input id="staff-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </FormField>
          <FormField id="staff-email" label="Email address">
            <Input id="staff-email" required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </FormField>
          <FormField id="staff-phone" label="Phone number">
            <Input id="staff-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </FormField>
          <SelectField
            id="staff-branch"
            name="branchId"
            label="Training centre"
            value={form.branchId}
            onValueChange={(value) => setForm({ ...form, branchId: value || "" })}
            required
            options={branches.map((branch) => ({ value: branch.id, label: branch.name + " (" + branch.code + ")" }))}
          />
          <SelectField
            id="staff-role"
            name="role"
            label="Role"
            value={form.role}
            onValueChange={(value) => setForm({ ...form, role: (value || "STAFF") as Staff["role"] })}
            options={roleOptions}
          />
          <SelectField
            id="staff-status"
            name="status"
            label="Status"
            value={form.status}
            onValueChange={(value) => setForm({ ...form, status: (value || "ACTIVE") as Staff["status"] })}
            options={statusOptions}
          />
          {message ? <Alert variant="destructive" role="alert">{message}</Alert> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading || branches.length === 0}>{loading ? "Saving…" : "Update staff"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input, SelectField } from "@/components/ui";

type Student = {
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

type StudentFormState = Omit<Student, "id">;

const genderOptions = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];
const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
];
const fields: { name: keyof Omit<StudentFormState, "gender" | "status">; label: string; type?: string; required?: boolean }[] = [
  { name: "name", label: "Student name", required: true },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone number" },
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "fatherName", label: "Father name" },
  { name: "motherName", label: "Mother name" },
  { name: "address", label: "Address" },
  { name: "city", label: "City" },
  { name: "district", label: "District" },
  { name: "state", label: "State" },
  { name: "postalCode", label: "PIN code" },
  { name: "qualification", label: "Qualification" },
];

export function EditStudentForm({ student }: { student: Student }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<StudentFormState>({
    name: student.name,
    email: student.email,
    phone: student.phone,
    dateOfBirth: student.dateOfBirth,
    gender: student.gender,
    fatherName: student.fatherName,
    motherName: student.motherName,
    address: student.address,
    city: student.city,
    district: student.district,
    state: student.state,
    postalCode: student.postalCode,
    qualification: student.qualification,
    status: student.status,
  });

  function resetForm() {
    setForm({
      name: student.name,
      email: student.email,
      phone: student.phone,
      dateOfBirth: student.dateOfBirth,
      gender: student.gender,
      fatherName: student.fatherName,
      motherName: student.motherName,
      address: student.address,
      city: student.city,
      district: student.district,
      state: student.state,
      postalCode: student.postalCode,
      qualification: student.qualification,
      status: student.status,
    });
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/students/" + student.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, email: form.email || null, phone: form.phone || null, dateOfBirth: form.dateOfBirth || null }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Student update failed.");
      setOpen(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" size="sm" variant="outline" onClick={resetForm}>Edit</Button>} />
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Edit student profile</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <FormField key={field.name} id={"edit-student-" + field.name} label={field.label}>
                <Input id={"edit-student-" + field.name} type={field.type || "text"} required={field.required} value={form[field.name]} onChange={(event) => setForm({ ...form, [field.name]: event.target.value })} />
              </FormField>
            ))}
            <SelectField id="edit-student-gender" name="gender" label="Gender" value={form.gender} onValueChange={(value) => setForm({ ...form, gender: value || "" })} placeholder="Select gender" options={genderOptions} />
            <SelectField id="edit-student-status" name="status" label="Student status" value={form.status} onValueChange={(value) => setForm({ ...form, status: (value || "ACTIVE") as StudentFormState["status"] })} options={statusOptions} />
          </div>
          {error ? <Alert variant="destructive" role="alert">{error}</Alert> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Updating…" : "Update student"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input, SelectField } from "@/components/ui";

type StudentFormState = {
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
};

const initialForm: StudentFormState = {
  name: "", email: "", phone: "", dateOfBirth: "", gender: "",
  fatherName: "", motherName: "", address: "", city: "", district: "",
  state: "Haryana", postalCode: "", qualification: "",
};

const personalFields: { name: keyof StudentFormState; label: string; type?: string; required?: boolean }[] = [
  { name: "name", label: "Student full name *", required: true },
  { name: "email", label: "Email address", type: "email" },
  { name: "phone", label: "Mobile number", type: "tel" },
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "fatherName", label: "Father's name" },
  { name: "motherName", label: "Mother's name" },
  { name: "qualification", label: "Qualification" },
];

const genderOptions = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

export function StudentForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState<StudentFormState>(initialForm);

  function updateField(field: keyof StudentFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to register student.");
      setForm(initialForm);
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
      <DialogTrigger render={<Button type="button" onClick={() => setMessage("")}>Register student</Button>} />
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader><DialogTitle>New student registration</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="grid min-w-0 gap-5">
          <section className="grid min-w-0 gap-3">
            <h3 className="text-sm font-bold text-foreground">Personal details</h3>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              {personalFields.map((field) => (
                <FormField key={field.name} id={"student-" + field.name} label={field.label}>
                  <Input id={"student-" + field.name} type={field.type || "text"} required={field.required} value={form[field.name]} onChange={(event) => updateField(field.name, event.target.value)} />
                </FormField>
              ))}
              <SelectField id="student-gender" name="gender" label="Gender" value={form.gender} onValueChange={(value) => updateField("gender", value || "")} placeholder="Select gender" options={genderOptions} />
            </div>
          </section>
          <section className="grid min-w-0 gap-3">
            <h3 className="text-sm font-bold text-foreground">Address details</h3>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <FormField id="student-address" label="Full address" className="sm:col-span-2"><Input id="student-address" value={form.address} onChange={(event) => updateField("address", event.target.value)} /></FormField>
              <FormField id="student-city" label="City / village"><Input id="student-city" value={form.city} onChange={(event) => updateField("city", event.target.value)} /></FormField>
              <FormField id="student-district" label="District"><Input id="student-district" value={form.district} onChange={(event) => updateField("district", event.target.value)} /></FormField>
              <FormField id="student-state" label="State"><Input id="student-state" value={form.state} onChange={(event) => updateField("state", event.target.value)} /></FormField>
              <FormField id="student-postal" label="PIN code"><Input id="student-postal" value={form.postalCode} onChange={(event) => updateField("postalCode", event.target.value)} /></FormField>
            </div>
          </section>
          {message ? <Alert variant="destructive" role="alert">{message}</Alert> : null}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Registering…" : "Register student"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { IndianRupee } from "lucide-react";
import { Alert, Button, FormField, Input, SelectField, Textarea } from "@/components/ui";

type Admission = {
  id: string;
  admissionNumber: string;
  student: { user: { name: string } };
  batch: { course: { name: string; fees: string } };
  branch: { name: string };
  courseFee: string;
  paidAmount: number;
  balance: number;
};

const paymentMethods = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "DEBIT_CARD", label: "Debit Card" },
  { value: "CREDIT_CARD", label: "Credit Card" },
  { value: "CHEQUE", label: "Cheque" },
];
const paymentStatuses = [
  { value: "COMPLETED", label: "Completed / Received" },
  { value: "PENDING", label: "Pending Verification" },
];

export function PaymentForm({ admissions }: { admissions: Admission[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    admissionId: "",
    amount: "",
    method: "CASH",
    status: "COMPLETED",
    transactionReference: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const selectedAdmission = admissions.find((admission) => admission.id === form.admissionId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Payment could not be saved.");
      setForm({ admissionId: "", amount: "", method: "CASH", status: "COMPLETED", transactionReference: "", notes: "" });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid min-w-0 gap-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <header className="flex items-center gap-2">
        <IndianRupee className="text-emerald-600" size={22} />
        <h3 className="text-lg font-semibold tracking-tight">Record new payment</h3>
      </header>
      <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
        <SelectField id="payment-admission" name="admissionId" label="Select admission *" value={form.admissionId} onValueChange={(value) => setForm({ ...form, admissionId: value || "" })} required placeholder="Select student admission" options={admissions.map((admission) => ({ value: admission.id, label: admission.student.user.name + " — " + admission.batch.course.name + " (" + admission.admissionNumber + ")" }))} />
        {selectedAdmission ? (
          <div className="grid gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm sm:grid-cols-2">
            <p><strong>Student:</strong> {selectedAdmission.student.user.name}</p>
            <p><strong>Course:</strong> {selectedAdmission.batch.course.name}</p>
            <p><strong>Centre:</strong> {selectedAdmission.branch.name}</p>
            <p><strong>Course fee:</strong> ₹{Number(selectedAdmission.courseFee).toLocaleString("en-IN")}</p>
            <p><strong>Already paid:</strong> ₹{selectedAdmission.paidAmount.toLocaleString("en-IN")}</p>
            <p className="font-semibold text-orange-700"><strong>Remaining balance:</strong> ₹{selectedAdmission.balance.toLocaleString("en-IN")}</p>
          </div>
        ) : null}
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <FormField id="payment-amount" label="Payment amount (₹) *"><Input id="payment-amount" type="number" required min="0.01" step="0.01" max={selectedAdmission?.balance} value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="Enter amount" /></FormField>
          <SelectField id="payment-method" name="method" label="Payment method *" value={form.method} onValueChange={(value) => setForm({ ...form, method: value || "CASH" })} options={paymentMethods} />
          <SelectField id="payment-status" name="status" label="Payment status *" value={form.status} onValueChange={(value) => setForm({ ...form, status: value || "COMPLETED" })} options={paymentStatuses} />
          <FormField id="payment-reference" label="Transaction reference"><Input id="payment-reference" value={form.transactionReference} onChange={(event) => setForm({ ...form, transactionReference: event.target.value })} placeholder="UPI / Bank reference" /></FormField>
        </div>
        <FormField id="payment-notes" label="Notes"><Textarea id="payment-notes" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows={3} placeholder="Optional payment notes" /></FormField>
        {error ? <Alert variant="destructive" role="alert">{error}</Alert> : null}
        <div><Button type="submit" disabled={loading || admissions.length === 0}>{loading ? "Saving…" : "Record payment"}</Button></div>
      </form>
    </section>
  );
}

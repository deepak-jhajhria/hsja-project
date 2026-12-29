"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IndianRupee } from "lucide-react";
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, FormField, Input, SelectField, Textarea } from "@/components/ui";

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

const initialForm = {
  admissionId: "",
  amount: "",
  method: "CASH",
  status: "COMPLETED",
  transactionReference: "",
  notes: "",
};

export function PaymentForm({ admissions }: { admissions: Admission[] }) {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const selectedAdmission = admissions.find((item) => item.id === form.admissionId);
  const update = (key: keyof typeof initialForm, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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
      setForm(initialForm);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <IndianRupee className="size-5 text-emerald-600" />
          Record New Payment
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="payment-admission" label="Select Admission *">
            <SelectField
              id="payment-admission"
              name="admissionId"
              label=""
              value={form.admissionId}
              onValueChange={(value) => update("admissionId", value || "")}
              required
              placeholder="Select student admission"
              options={admissions.map((admission) => ({
                value: admission.id,
                label: admission.student.user.name + " — " + admission.batch.course.name + " (" + admission.admissionNumber + ")",
              }))}
            />
          </FormField>

          {selectedAdmission && (
            <div className="grid gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm sm:grid-cols-2">
              <p><strong>Student:</strong> {selectedAdmission.student.user.name}</p>
              <p><strong>Course:</strong> {selectedAdmission.batch.course.name}</p>
              <p><strong>Centre:</strong> {selectedAdmission.branch.name}</p>
              <p><strong>Course fee:</strong> ₹{Number(selectedAdmission.courseFee).toLocaleString("en-IN")}</p>
              <p><strong>Already paid:</strong> ₹{selectedAdmission.paidAmount.toLocaleString("en-IN")}</p>
              <p className="font-semibold text-orange-700"><strong>Remaining:</strong> ₹{selectedAdmission.balance.toLocaleString("en-IN")}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="payment-amount" label="Payment Amount (₹) *">
              <Input id="payment-amount" type="number" required min="0.01" step="0.01" max={selectedAdmission?.balance} value={form.amount} onChange={(event) => update("amount", event.target.value)} placeholder="Enter amount" />
            </FormField>
            <SelectField
              id="payment-method"
              name="method"
              label="Payment Method *"
              value={form.method}
              onValueChange={(value) => update("method", value || "CASH")}
              options={[
                { value: "CASH", label: "Cash" },
                { value: "UPI", label: "UPI" },
                { value: "BANK_TRANSFER", label: "Bank Transfer" },
                { value: "DEBIT_CARD", label: "Debit Card" },
                { value: "CREDIT_CARD", label: "Credit Card" },
                { value: "CHEQUE", label: "Cheque" },
              ]}
            />
            <SelectField
              id="payment-status"
              name="status"
              label="Payment Status *"
              value={form.status}
              onValueChange={(value) => update("status", value || "COMPLETED")}
              options={[
                { value: "COMPLETED", label: "Completed / Received" },
                { value: "PENDING", label: "Pending Verification" },
              ]}
            />
            <FormField id="payment-reference" label="Transaction Reference">
              <Input id="payment-reference" value={form.transactionReference} onChange={(event) => update("transactionReference", event.target.value)} placeholder="UPI / Bank reference" />
            </FormField>
          </div>

          <FormField id="payment-notes" label="Notes">
            <Textarea id="payment-notes" rows={3} value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Optional payment notes" />
          </FormField>

          {error && <Alert variant="destructive" role="alert">{error}</Alert>}
          <Button type="submit" disabled={loading || admissions.length === 0}>
            {loading ? "Saving…" : "Record Payment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

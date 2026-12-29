"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Alert, Button, FormField, Input, SelectField, Textarea } from "@/components/ui";

type RefundPayment = {
  id: string;
  receiptNumber: string;
  amount: string;
  studentName: string;
  courseName: string;
  refundableBalance: number;
};

export function RefundForm({ payments }: { payments: RefundPayment[] }) {
  const router = useRouter();
  const [paymentId, setPaymentId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const selectedPayment = payments.find((payment) => payment.id === paymentId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!selectedPayment) {
      setError("Please select a payment.");
      return;
    }
    const refundAmount = Number(amount);
    if (!Number.isFinite(refundAmount) || refundAmount <= 0) {
      setError("Enter a valid refund amount.");
      return;
    }
    if (refundAmount > selectedPayment.refundableBalance) {
      setError("Refund amount cannot exceed the refundable balance.");
      return;
    }
    if (!reason.trim()) {
      setError("Please enter a refund reason.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, amount, reason: reason.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create refund request.");
      setSuccess("Refund request created successfully!");
      setPaymentId("");
      setAmount("");
      setReason("");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="grid min-w-0 gap-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <header className="flex items-center gap-3">
        <span className="rounded-lg bg-orange-50 p-2"><RotateCcw className="text-orange-600" size={22} /></span>
        <div><h3 className="font-semibold text-foreground">Create refund request</h3><p className="text-sm text-muted-foreground">Request a refund against a completed payment.</p></div>
      </header>
      <form onSubmit={handleSubmit} className="grid min-w-0 gap-4">
        <SelectField id="refund-payment" name="paymentId" label="Select payment *" value={paymentId} onValueChange={(value) => { setPaymentId(value || ""); setAmount(""); }} required placeholder="Select a payment" options={payments.map((payment) => ({ value: payment.id, label: payment.receiptNumber + " — " + payment.studentName + " — ₹" + Number(payment.amount).toLocaleString("en-IN") }))} />
        {selectedPayment ? (
          <div className="grid gap-2 rounded-xl bg-muted/40 p-4 text-sm sm:grid-cols-2">
            <p><span className="text-muted-foreground">Student:</span> <strong>{selectedPayment.studentName}</strong></p>
            <p><span className="text-muted-foreground">Course:</span> <strong>{selectedPayment.courseName}</strong></p>
            <p><span className="text-muted-foreground">Payment amount:</span> <strong>₹{Number(selectedPayment.amount).toLocaleString("en-IN")}</strong></p>
            <p><span className="text-muted-foreground">Refundable balance:</span> <strong className="text-emerald-700">₹{selectedPayment.refundableBalance.toLocaleString("en-IN")}</strong></p>
          </div>
        ) : null}
        <FormField id="refund-amount" label="Refund amount (₹) *"><Input id="refund-amount" type="number" min="0.01" step="0.01" max={selectedPayment?.refundableBalance} value={amount} onChange={(event) => setAmount(event.target.value)} required placeholder="Enter refund amount" /></FormField>
        <FormField id="refund-reason" label="Refund reason *"><Textarea id="refund-reason" value={reason} onChange={(event) => setReason(event.target.value)} required maxLength={1000} rows={3} placeholder="Enter reason for refund…" /></FormField>
        {error ? <Alert variant="destructive" role="alert">{error}</Alert> : null}
        {success ? <Alert variant="success" role="status">{success}</Alert> : null}
        <div><Button type="submit" disabled={loading || payments.length === 0}>{loading ? "Submitting…" : "Create refund request"}</Button></div>
      </form>
    </section>
  );
}

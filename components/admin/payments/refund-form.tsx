"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Alert, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, FormField, Input, SelectField, Textarea } from "@/components/ui";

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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!selectedPayment) return setError("Please select a payment.");
    const refundAmount = Number(amount);
    if (!Number.isInteger(refundAmount) || refundAmount <= 0) return setError("Enter a whole-rupee refund amount without decimals.");
    if (refundAmount > selectedPayment.refundableBalance) return setError("Refund amount cannot exceed the refundable balance.");
    if (!reason.trim()) return setError("Please enter a refund reason.");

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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-lg">
          <span className="rounded-lg bg-orange-50 p-2 text-orange-600"><RotateCcw className="size-5" /></span>
          Create Refund Request
        </CardTitle>
        <CardDescription>Request a refund against a completed payment.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <SelectField
            id="refund-payment"
            name="paymentId"
            label="Select Payment *"
            value={paymentId}
            onValueChange={(value) => { setPaymentId(value || ""); setAmount(""); }}
            required
            placeholder="Select a payment"
            options={payments.map((payment) => ({
              value: payment.id,
              label: payment.receiptNumber + " — " + payment.studentName + " — ₹" + Number(payment.amount).toLocaleString("en-IN"),
            }))}
          />

          {selectedPayment && (
            <div className="grid gap-2 rounded-xl border bg-muted/30 p-4 text-sm sm:grid-cols-2">
              <p><span className="text-muted-foreground">Student:</span> <strong>{selectedPayment.studentName}</strong></p>
              <p><span className="text-muted-foreground">Course:</span> <strong>{selectedPayment.courseName}</strong></p>
              <p><span className="text-muted-foreground">Payment amount:</span> <strong>₹{Number(selectedPayment.amount).toLocaleString("en-IN")}</strong></p>
              <p><span className="text-muted-foreground">Refundable balance:</span> <strong className="text-emerald-700">₹{selectedPayment.refundableBalance.toLocaleString("en-IN")}</strong></p>
            </div>
          )}

          <FormField id="refund-amount" label="Refund Amount (₹) *">
            <Input
              id="refund-amount"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={8}
              autoComplete="off"
              value={amount}
              onChange={(event) => {\n                const nextValue = event.target.value;\n                if (/^\\d{0,8}$/.test(nextValue)) setAmount(nextValue);\n              }}
              required
              placeholder="Enter whole rupees only"
              aria-describedby="refund-amount-help"
            />
            <p id="refund-amount-help" className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Enter whole rupees only. Decimal values are not accepted.
            </p>
          </FormField>
          <FormField id="refund-reason" label="Refund Reason *">
            <Textarea id="refund-reason" value={reason} onChange={(event) => setReason(event.target.value)} required maxLength={1000} rows={3} placeholder="Enter reason for refund…" />
          </FormField>

          {error && <Alert variant="destructive" role="alert">{error}</Alert>}
          {success && <Alert variant="success" role="status">{success}</Alert>}
          <Button type="submit" disabled={loading || payments.length === 0}>
            {loading ? "Submitting…" : "Create Refund Request"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

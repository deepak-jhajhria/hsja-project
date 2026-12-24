
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";

type RefundPayment = {
    id: string;
    receiptNumber: string;
    amount: string;
    studentName: string;
    courseName: string;
    refundableBalance: number;
};

export function RefundForm({
    payments,
}: {
    payments: RefundPayment[];
}) {
    const router = useRouter();

    const [paymentId, setPaymentId] = useState("");
    const [amount, setAmount] = useState("");
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const selectedPayment = payments.find(
        (payment) => payment.id === paymentId
    );

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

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
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    paymentId,
                    amount,
                    reason: reason.trim(),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to create refund request.");
            }

            setSuccess("Refund request created successfully!");
            setPaymentId("");
            setAmount("");
            setReason("");

            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="rounded-xl border bg-white p-5">
            <div className="mb-5 flex items-center gap-3">
                <div className="rounded-lg bg-orange-50 p-2">
                    <RotateCcw className="text-orange-600" size={22} />
                </div>

                <div>
                    <h3 className="font-semibold text-gray-900">
                        Create Refund Request
                    </h3>
                    <p className="text-sm text-gray-500">
                        Request a refund against a completed payment.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Select Payment *
                    </label>

                    <select
                        value={paymentId}
                        onChange={(e) => {
                            setPaymentId(e.target.value);
                            setAmount("");
                        }}
                        required
                        className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                    >
                        <option value="">Select a payment</option>

                        {payments.map((payment) => (
                            <option key={payment.id} value={payment.id}>
                                {payment.receiptNumber} - {payment.studentName} - ₹
                                {Number(payment.amount).toLocaleString("en-IN")}
                            </option>
                        ))}
                    </select>
                </div>

                {selectedPayment && (
                    <div className="rounded-lg bg-gray-50 p-4 text-sm">
                        <p>
                            <span className="text-gray-500">Student:</span>{" "}
                            <strong>{selectedPayment.studentName}</strong>
                        </p>

                        <p className="mt-1">
                            <span className="text-gray-500">Course:</span>{" "}
                            <strong>{selectedPayment.courseName}</strong>
                        </p>

                        <p className="mt-1">
                            <span className="text-gray-500">Payment Amount:</span>{" "}
                            <strong>
                                ₹{Number(selectedPayment.amount).toLocaleString("en-IN")}
                            </strong>
                        </p>

                        <p className="mt-1">
                            <span className="text-gray-500">Refundable Balance:</span>{" "}
                            <strong className="text-green-700">
                                ₹{selectedPayment.refundableBalance.toLocaleString("en-IN")}
                            </strong>
                        </p>
                    </div>
                )}

                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Refund Amount (₹) *
                    </label>

                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        max={selectedPayment?.refundableBalance}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        placeholder="Enter refund amount"
                        className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Refund Reason *
                    </label>

                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        required
                        maxLength={1000}
                        rows={3}
                        placeholder="Enter reason for refund..."
                        className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                    />
                </div>

                {error && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                        {success}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading || payments.length === 0}
                    className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "Submitting..." : "Create Refund Request"}
                </button>
            </form>
        </div>
    );
}

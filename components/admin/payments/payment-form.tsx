"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IndianRupee } from "lucide-react";

type Admission = {
    id: string;
    admissionNumber: string;
    student: {
        user: {
            name: string;
        };
    };
    batch: {
        course: {
            name: string;
            fees: string;
        };
    };
    branch: {
        name: string;
    };
    courseFee: string;
    paidAmount: number;
    balance: number;
};

type PaymentFormProps = {
    admissions: Admission[];
};

export function PaymentForm({ admissions }: PaymentFormProps) {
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

    const selectedAdmission = admissions.find(
        (admission) => admission.id === form.admissionId
    );

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch("/api/payments", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Payment could not be saved.");
            }

            setForm({
                admissionId: "",
                amount: "",
                method: "CASH",
                status: "COMPLETED",
                transactionReference: "",
                notes: "",
            });

            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="rounded-xl border bg-white p-5">
            <div className="mb-5 flex items-center gap-2">
                <IndianRupee className="text-emerald-600" size={22} />
                <h3 className="text-lg font-semibold text-gray-900">
                    Record New Payment
                </h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Select Admission *
                    </label>

                    <select
                        required
                        value={form.admissionId}
                        onChange={(e) =>
                            setForm({ ...form, admissionId: e.target.value })
                        }
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    >
                        <option value="">Select student admission</option>

                        {admissions.map((admission) => (
                            <option key={admission.id} value={admission.id}>
                                {admission.student.user.name} -{" "}
                                {admission.batch.course.name} (
                                {admission.admissionNumber})
                            </option>
                        ))}
                    </select>
                </div>

                {selectedAdmission && (
                    <div className="rounded-lg bg-emerald-50 p-4 text-sm">
                        <p>
                            <strong>Student:</strong>{" "}
                            {selectedAdmission.student.user.name}
                        </p>
                        <p>
                            <strong>Course:</strong>{" "}
                            {selectedAdmission.batch.course.name}
                        </p>
                        <p>
                            <strong>Centre:</strong>{" "}
                            {selectedAdmission.branch.name}
                        </p>
                        <p>
                            <strong>Course Fee:</strong> ₹
                            {Number(selectedAdmission.courseFee).toLocaleString("en-IN")}
                        </p>
                        <p>
                            <strong>Already Paid:</strong> ₹
                            {selectedAdmission.paidAmount.toLocaleString("en-IN")}
                        </p>
                        <p className="font-semibold text-orange-700">
                            Remaining Balance: ₹
                            {selectedAdmission.balance.toLocaleString("en-IN")}
                        </p>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Payment Amount (₹) *
                        </label>
                        <input
                            type="number"
                            required
                            min="0.01"
                            step="0.01"
                            max={selectedAdmission?.balance}
                            value={form.amount}
                            onChange={(e) =>
                                setForm({ ...form, amount: e.target.value })
                            }
                            placeholder="Enter amount"
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Payment Method *
                        </label>
                        <select
                            value={form.method}
                            onChange={(e) =>
                                setForm({ ...form, method: e.target.value })
                            }
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                        >
                            <option value="CASH">Cash</option>
                            <option value="UPI">UPI</option>
                            <option value="BANK_TRANSFER">Bank Transfer</option>
                            <option value="DEBIT_CARD">Debit Card</option>
                            <option value="CREDIT_CARD">Credit Card</option>
                            <option value="CHEQUE">Cheque</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Payment Status *
                        </label>
                        <select
                            value={form.status}
                            onChange={(e) =>
                                setForm({ ...form, status: e.target.value })
                            }
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                        >
                            <option value="COMPLETED">Completed / Received</option>
                            <option value="PENDING">Pending Verification</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Transaction Reference
                        </label>
                        <input
                            value={form.transactionReference}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    transactionReference: e.target.value,
                                })
                            }
                            placeholder="UPI / Bank reference"
                            className="w-full rounded-lg border px-3 py-2 text-sm"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Notes
                    </label>
                    <textarea
                        value={form.notes}
                        onChange={(e) =>
                            setForm({ ...form, notes: e.target.value })
                        }
                        rows={3}
                        placeholder="Optional payment notes"
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                </div>

                {error && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading || admissions.length === 0}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "Saving..." : "Record Payment"}
                </button>
            </form>
        </div>
    );
}

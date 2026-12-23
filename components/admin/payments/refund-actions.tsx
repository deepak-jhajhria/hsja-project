
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle } from "lucide-react";

export function RefundActions({
    refundId,
    status,
}: {
    refundId: string;
    status: string;
}) {
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);
    const [referenceNumber, setReferenceNumber] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function updateRefund(
        newStatus: "COMPLETED" | "REJECTED"
    ) {
        setError("");

        if (
            newStatus === "COMPLETED" &&
            referenceNumber.trim().length < 3
        ) {
            setError("Please enter a valid transaction reference.");
            return;
        }

        if (
            newStatus === "REJECTED" &&
            !window.confirm("Are you sure you want to reject this refund?")
        ) {
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`/api/refunds/${refundId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(
                    newStatus === "COMPLETED"
                        ? {
                              status: newStatus,
                              referenceNumber: referenceNumber.trim(),
                          }
                        : {
                              status: newStatus,
                          }
                ),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to update refund.");
            }

            setIsOpen(false);
            setReferenceNumber("");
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

    if (status !== "PENDING") {
        return (
            <span className="text-xs text-gray-400">
                Processed
            </span>
        );
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700"
            >
                <CheckCircle size={14} />
                Complete
            </button>

            <button
                type="button"
                disabled={loading}
                onClick={() => updateRefund("REJECTED")}
                className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
                <XCircle size={14} />
                Reject
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Complete Refund
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Enter the actual bank/UPI transaction reference.
                        </p>

                        <div className="mt-5">
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                UTR / Transaction Reference *
                            </label>

                            <input
                                value={referenceNumber}
                                onChange={(e) =>
                                    setReferenceNumber(e.target.value)
                                }
                                maxLength={200}
                                placeholder="Enter transaction reference"
                                className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-green-500"
                            />
                        </div>

                        {error && (
                            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                                {error}
                            </p>
                        )}

                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => {
                                    setIsOpen(false);
                                    setError("");
                                }}
                                className="rounded-lg border px-4 py-2 text-sm text-gray-700"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={loading}
                                onClick={() => updateRefund("COMPLETED")}
                                className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                            >
                                {loading ? "Processing..." : "Confirm Refund"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

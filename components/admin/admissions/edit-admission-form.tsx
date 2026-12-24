
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Admission = {
    id: string;
    status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "DROPPED";
    remarks: string | null;
};

type Props = {
    admission: Admission;
};

export function EditAdmissionForm({ admission }: Props) {
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        status: admission.status,
        remarks: admission.remarks || "",
    });

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(`/api/admissions/${admission.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const result = await response.json();

            if (!response.ok) {
                setError(result.error || "Admission update failed.");
                return;
            }

            setSuccess("Admission updated successfully!");
            setIsOpen(false);
            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={() => {
                    setForm({
                        status: admission.status,
                        remarks: admission.remarks || "",
                    });
                    setError("");
                    setSuccess("");
                    setIsOpen(true);
                }}
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700"
            >
                Edit
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <h2 className="mb-5 text-lg font-semibold text-gray-900">
                            Edit Admission
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Admission Status
                                </label>

                                <select
                                    value={form.status}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            status: e.target.value as Admission["status"],
                                        })
                                    }
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="CONFIRMED">Confirmed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="DROPPED">Dropped</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Remarks
                                </label>

                                <textarea
                                    value={form.remarks}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            remarks: e.target.value,
                                        })
                                    }
                                    rows={3}
                                    maxLength={1000}
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                                    placeholder="Enter remarks..."
                                />
                            </div>

                            {error && (
                                <p className="text-sm text-red-600">{error}</p>
                            )}

                            {success && (
                                <p className="text-sm text-green-600">{success}</p>
                            )}

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    disabled={loading}
                                    className="rounded-md border px-4 py-2 text-sm text-gray-700"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="rounded-md bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {loading ? "Updating..." : "Update Admission"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

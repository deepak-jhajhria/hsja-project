
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type BatchStatus =
    | "UPCOMING"
    | "RUNNING"
    | "COMPLETED"
    | "CANCELLED";

type Batch = {
    id: string;
    name: string;
    code: string;
    startDate: string;
    endDate: string | null;
    capacity: number | null;
    status: BatchStatus;
};

type EditBatchFormProps = {
    batch: Batch;
};

export function EditBatchForm({ batch }: EditBatchFormProps) {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
        name: batch.name,
        code: batch.code,
        startDate: batch.startDate,
        endDate: batch.endDate || "",
        capacity: batch.capacity?.toString() || "",
        status: batch.status,
    });

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (form.endDate && form.endDate < form.startDate) {
            setError("End date cannot be before start date.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`/api/batches/${batch.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...form,
                    endDate: form.endDate || null,
                    capacity: form.capacity
                        ? Number(form.capacity)
                        : null,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                setError(result.error || "Batch update failed.");
                return;
            }

            setSuccess("Batch updated successfully!");

            // Automatically close the edit form
            setOpen(false);

            // Refresh updated batch data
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
                    setOpen(!open);
                    setError("");
                    setSuccess("");
                }}
                className="rounded-lg border border-emerald-200 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
            >
                {open ? "Close" : "Edit"}
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <h3 className="mb-5 text-lg font-semibold">
                            Edit Batch
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Batch Name *
                                </label>

                                <input
                                    value={form.name}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            name: e.target.value,
                                        })
                                    }
                                    required
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Batch Code *
                                </label>

                                <input
                                    value={form.code}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            code: e.target.value,
                                        })
                                    }
                                    required
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Start Date *
                                </label>

                                <input
                                    type="date"
                                    value={form.startDate}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            startDate: e.target.value,
                                        })
                                    }
                                    required
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    End Date
                                </label>

                                <input
                                    type="date"
                                    value={form.endDate}
                                    min={form.startDate}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            endDate: e.target.value,
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Batch Capacity
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    value={form.capacity}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            capacity: e.target.value,
                                        })
                                    }
                                    placeholder="Unlimited"
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Batch Status
                                </label>

                                <select
                                    value={form.status}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            status: e.target.value as BatchStatus,
                                        })
                                    }
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                >
                                    <option value="UPCOMING">Upcoming</option>
                                    <option value="RUNNING">Running</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                            </div>

                            {error && (
                                <p className="text-sm text-red-600">{error}</p>
                            )}

                            {success && (
                                <p className="text-sm text-green-600">{success}</p>
                            )}

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {loading ? "Updating..." : "Update Batch"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}


"use client";

import { useState } from "react";

type Branch = {
    id: string;
    name: string;
    code: string;
    type: "HEAD_OFFICE" | "TRAINING_CENTRE";
    status: "ACTIVE" | "INACTIVE";
    address: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    postalCode: string | null;
    phone: string | null;
    email: string | null;
};

export function EditBranchForm({ branch }: { branch: Branch }) {
    const [open, setOpen] = useState(false);

    const [form, setForm] = useState({
        name: branch.name,
        code: branch.code,
        type: branch.type,
        address: branch.address || "",
        city: branch.city || "",
        district: branch.district || "",
        state: branch.state || "",
        postalCode: branch.postalCode || "",
        phone: branch.phone || "",
        email: branch.email || "",
        status: branch.status,
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    function updateField(field: keyof typeof form, value: string) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(`/api/branches/${branch.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const result = await response.json();

            if (!response.ok) {
                setMessage(result.message || "Update failed");
                return;
            }

            setOpen(false);
            window.location.reload();
        } catch {
            setMessage("Something went wrong");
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
                        name: branch.name,
                        code: branch.code,
                        type: branch.type,
                        address: branch.address || "",
                        city: branch.city || "",
                        district: branch.district || "",
                        state: branch.state || "",
                        postalCode: branch.postalCode || "",
                        phone: branch.phone || "",
                        email: branch.email || "",
                        status: branch.status,
                    });

                    setOpen(true);
                    setMessage("");
                }}
                className="rounded-lg border px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
            >
                Edit
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6">
                        <h3 className="mb-5 text-lg font-semibold">
                            Edit Training Centre
                        </h3>

                        <form
                            onSubmit={handleSubmit}
                            className="grid gap-4 md:grid-cols-2"
                        >
                            <input
                                required
                                value={form.name}
                                onChange={(e) => updateField("name", e.target.value)}
                                placeholder="Centre Name"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                required
                                value={form.code}
                                onChange={(e) =>
                                    updateField("code", e.target.value.toUpperCase())
                                }
                                placeholder="Centre Code"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            <select
                                value={form.type}
                                onChange={(e) => updateField("type", e.target.value)}
                                className="rounded-lg border px-3 py-2 text-sm"
                            >
                                <option value="TRAINING_CENTRE">Training Centre</option>
                                <option value="HEAD_OFFICE">Head Office</option>
                            </select>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Centre Status
                                </label>

                                <select
                                    value={form.status}
                                    onChange={(e) =>
                                        setForm({ ...form, status: e.target.value as "ACTIVE" | "INACTIVE" })
                                    }
                                    className="w-full rounded-lg border px-3 py-2 text-sm"
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                            </div>
                            <input
                                value={form.phone}
                                onChange={(e) => updateField("phone", e.target.value)}
                                placeholder="Phone"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => updateField("email", e.target.value)}
                                placeholder="Email"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                value={form.address}
                                onChange={(e) => updateField("address", e.target.value)}
                                placeholder="Full Address"
                                className="rounded-lg border px-3 py-2 text-sm md:col-span-2"
                            />

                            <input
                                value={form.city}
                                onChange={(e) => updateField("city", e.target.value)}
                                placeholder="City / Village"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                value={form.district}
                                onChange={(e) => updateField("district", e.target.value)}
                                placeholder="District"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                value={form.state}
                                onChange={(e) => updateField("state", e.target.value)}
                                placeholder="State"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                value={form.postalCode}
                                onChange={(e) => updateField("postalCode", e.target.value)}
                                placeholder="PIN Code"
                                className="rounded-lg border px-3 py-2 text-sm"
                            />

                            {message && (
                                <p className="text-sm text-red-600 md:col-span-2">
                                    {message}
                                </p>
                            )}

                            <div className="flex gap-2 md:col-span-2">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {loading ? "Updating..." : "Update Centre"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="rounded-lg border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

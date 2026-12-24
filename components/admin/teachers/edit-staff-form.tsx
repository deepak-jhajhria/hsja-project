
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Branch = {
    id: string;
    name: string;
    code: string;
};

type Staff = {
    id: string;
    membershipId: string;
    name: string;
    email: string;
    phone: string;
    branchId: string;
    role: "TEACHER" | "BRANCH_ADMIN" | "STAFF";
    status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
};

export function EditStaffForm({
    staff,
    branches,
}: {
    staff: Staff;
    branches: Branch[];
}) {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
        branchId: staff.branchId,
        role: staff.role,
        status: staff.status,
    });

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(
                `/api/staff/${staff.membershipId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(form),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                setMessage(result.message || "Failed to update staff");
                return;
            }

            setOpen(false);
            router.refresh();
        } catch {
            setMessage("Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={() => {
                    setForm({
                        name: staff.name,
                        email: staff.email,
                        phone: staff.phone,
                        branchId: staff.branchId,
                        role: staff.role,
                        status: staff.status,
                    });
                    setMessage("");
                    setOpen(true);
                }}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
            >
                Edit
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6">
                        <h3 className="mb-5 text-lg font-semibold">
                            Edit Staff
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input
                                required
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                                placeholder="Full Name"
                                className="w-full rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                required
                                type="email"
                                value={form.email}
                                onChange={(e) =>
                                    setForm({ ...form, email: e.target.value })
                                }
                                placeholder="Email Address"
                                className="w-full rounded-lg border px-3 py-2 text-sm"
                            />

                            <input
                                value={form.phone}
                                onChange={(e) =>
                                    setForm({ ...form, phone: e.target.value })
                                }
                                placeholder="Phone Number"
                                className="w-full rounded-lg border px-3 py-2 text-sm"
                            />

                            <select
                                required
                                value={form.branchId}
                                onChange={(e) =>
                                    setForm({ ...form, branchId: e.target.value })
                                }
                                className="w-full rounded-lg border px-3 py-2 text-sm"
                            >
                                {branches.map((branch) => (
                                    <option key={branch.id} value={branch.id}>
                                        {branch.name} ({branch.code})
                                    </option>
                                ))}
                            </select>

                            <select
                                value={form.role}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        role: e.target.value as
                                            | "TEACHER"
                                            | "BRANCH_ADMIN" | "STAFF",
                                    })
                                }
                                className="w-full rounded-lg border px-3 py-2 text-sm"
                            >
                                <option value="TEACHER">Teacher</option>
                                <option value="BRANCH_ADMIN">Branch Admin</option>
                                <option value="STAFF">Staff</option>
                            </select>

                            <select
                                value={form.status}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        status: e.target.value as
                                            | "ACTIVE"
                                            | "INACTIVE"
                                            | "SUSPENDED",
                                    })
                                }
                                className="w-full rounded-lg border px-3 py-2 text-sm"
                            >
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="SUSPENDED">Suspended</option>
                            </select>

                            {message && (
                                <p className="text-sm text-red-600">
                                    {message}
                                </p>
                            )}

                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {loading ? "Saving..." : "Update Staff"}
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
        </>
    );
}

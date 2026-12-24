
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function StudentForm() {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        dateOfBirth: "",
        gender: "",
        fatherName: "",
        motherName: "",
        address: "",
        city: "",
        district: "",
        state: "Haryana",
        postalCode: "",
        qualification: "",
    });

    function updateField(field: string, value: string) {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    }

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            const response = await fetch("/api/students", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            const result = await response.json();

            if (!response.ok) {
                setMessage(result.message || "Failed to register student");
                return;
            }

            setForm({
                name: "",
                email: "",
                phone: "",
                dateOfBirth: "",
                gender: "",
                fatherName: "",
                motherName: "",
                address: "",
                city: "",
                district: "",
                state: "Haryana",
                postalCode: "",
                qualification: "",
            });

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
                    setMessage("");
                    setOpen(true);
                }}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
                + Register Student
            </button>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
                    <div className="my-auto w-full max-w-3xl rounded-xl bg-white p-6">
                        <div className="mb-5 flex items-center justify-between">
                            <h3 className="text-lg font-semibold">
                                New Student Registration
                            </h3>

                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="text-xl text-gray-500 hover:text-gray-800"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <h4 className="mb-3 font-semibold text-gray-800">
                                    Personal Details
                                </h4>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <input
                                        required
                                        value={form.name}
                                        onChange={(e) => updateField("name", e.target.value)}
                                        placeholder="Student Full Name *"
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    />

                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => updateField("email", e.target.value)}
                                        placeholder="Email Address"
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    />

                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) => updateField("phone", e.target.value)}
                                        placeholder="Mobile Number"
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    />

                                    <input
                                        type="date"
                                        value={form.dateOfBirth}
                                        onChange={(e) => updateField("dateOfBirth", e.target.value)}
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    />

                                    <select
                                        value={form.gender}
                                        onChange={(e) => updateField("gender", e.target.value)}
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHER">Other</option>
                                    </select>

                                    <input
                                        value={form.fatherName}
                                        onChange={(e) => updateField("fatherName", e.target.value)}
                                        placeholder="Father's Name"
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    />

                                    <input
                                        value={form.motherName}
                                        onChange={(e) => updateField("motherName", e.target.value)}
                                        placeholder="Mother's Name"
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    />

                                    <input
                                        value={form.qualification}
                                        onChange={(e) => updateField("qualification", e.target.value)}
                                        placeholder="Qualification"
                                        className="rounded-lg border px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-3 font-semibold text-gray-800">
                                    Address Details
                                </h4>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <input
                                        value={form.address}
                                        onChange={(e) => updateField("address", e.target.value)}
                                        placeholder="Full Address"
                                        className="rounded-lg border px-3 py-2 text-sm sm:col-span-2"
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
                                </div>
                            </div>

                            {message && (
                                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {message}
                                </p>
                            )}

                            <div className="flex gap-3 border-t pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                                >
                                    {loading ? "Registering..." : "Register Student"}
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

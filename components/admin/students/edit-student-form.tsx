
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Student = {
    id: string;
    name: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: string;
    fatherName: string;
    motherName: string;
    address: string;
    city: string;
    district: string;
    state: string;
    postalCode: string;
    qualification: string;
    status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
};

type Props = {
    student: Student;
};

export function EditStudentForm({ student }: Props) {
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        name: student.name,
        email: student.email,
        phone: student.phone,
        dateOfBirth: student.dateOfBirth,
        gender: student.gender,
        fatherName: student.fatherName,
        motherName: student.motherName,
        address: student.address,
        city: student.city,
        district: student.district,
        state: student.state,
        postalCode: student.postalCode,
        qualification: student.qualification,
        status: student.status,
    });

    function updateField(field: string, value: string) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        setLoading(true);

        try {
            const response = await fetch(`/api/students/${student.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...form,
                    email: form.email || null,
                    phone: form.phone || null,
                    dateOfBirth: form.dateOfBirth || null,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                setError(result.error || "Student update failed.");
                return;
            }

            setIsOpen(false);
            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const fields = [
        { name: "name", label: "Student Name", required: true },
        { name: "email", label: "Email", type: "email" },
        { name: "phone", label: "Phone Number" },
        { name: "dateOfBirth", label: "Date of Birth", type: "date" },
        { name: "fatherName", label: "Father Name" },
        { name: "motherName", label: "Mother Name" },
        { name: "address", label: "Address" },
        { name: "city", label: "City" },
        { name: "district", label: "District" },
        { name: "state", label: "State" },
        { name: "postalCode", label: "PIN Code" },
        { name: "qualification", label: "Qualification" },
    ];

    return (
        <div>
            <button
                type="button"
                onClick={() => {
                    setError("");
                    setIsOpen(true);
                }}
                className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700"
            >
                Edit
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <h2 className="mb-5 text-lg font-semibold text-gray-900">
                            Edit Student Profile
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {fields.map((field) => (
                                    <div key={field.name}>
                                        <label className="mb-1 block text-sm font-medium text-gray-700">
                                            {field.label}
                                        </label>

                                        <input
                                            type={field.type || "text"}
                                            required={field.required}
                                            value={form[field.name as keyof typeof form]}
                                            onChange={(e) =>
                                                updateField(field.name, e.target.value)
                                            }
                                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                                        />
                                    </div>
                                ))}

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Gender
                                    </label>

                                    <select
                                        value={form.gender}
                                        onChange={(e) => updateField("gender", e.target.value)}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="MALE">Male</option>
                                        <option value="FEMALE">Female</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Student Status
                                    </label>

                                    <select
                                        value={form.status}
                                        onChange={(e) => updateField("status", e.target.value)}
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                                    >
                                        <option value="ACTIVE">Active</option>
                                        <option value="INACTIVE">Inactive</option>
                                        <option value="SUSPENDED">Suspended</option>
                                    </select>
                                </div>
                            </div>

                            {error && (
                                <p className="text-sm text-red-600">{error}</p>
                            )}

                            <div className="flex justify-end gap-3 pt-3">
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
                                    {loading ? "Updating..." : "Update Student"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

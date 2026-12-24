
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Course = {
    id: string;
    name: string;
    code: string;
};

type Branch = {
    id: string;
    name: string;
    code: string;
};

type BatchFormProps = {
    courses: Course[];
    branches: Branch[];
};

export function BatchForm({ courses, branches }: BatchFormProps) {
    const router = useRouter();

    const [form, setForm] = useState({
        courseId: "",
        branchId: "",
        name: "",
        code: "",
        startDate: "",
        endDate: "",
        capacity: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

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
            const response = await fetch("/api/batches", {
                method: "POST",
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
                setError(result.error || "Batch creation failed.");
                return;
            }

            setSuccess("Batch created successfully!");

            setForm({
                courseId: "",
                branchId: "",
                name: "",
                code: "",
                startDate: "",
                endDate: "",
                capacity: "",
            });

            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Select Course *
                    </label>

                    <select
                        name="courseId"
                        value={form.courseId}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    >
                        <option value="">Choose Course</option>

                        {courses.map((course) => (
                            <option key={course.id} value={course.id}>
                                {course.name} ({course.code})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Training Centre *
                    </label>

                    <select
                        name="branchId"
                        value={form.branchId}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    >
                        <option value="">Choose Training Centre</option>

                        {branches.map((branch) => (
                            <option key={branch.id} value={branch.id}>
                                {branch.name} ({branch.code})
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Batch Name *
                    </label>

                    <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        placeholder="Example: Web Development Batch 01"
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Batch Code *
                    </label>

                    <input
                        name="code"
                        value={form.code}
                        onChange={handleChange}
                        required
                        placeholder="Example: WEB-2026-01"
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Start Date *
                    </label>

                    <input
                        type="date"
                        name="startDate"
                        value={form.startDate}
                        onChange={handleChange}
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
                        name="endDate"
                        value={form.endDate}
                        onChange={handleChange}
                        min={form.startDate || undefined}
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Batch Capacity
                    </label>

                    <input
                        type="number"
                        name="capacity"
                        value={form.capacity}
                        onChange={handleChange}
                        min="1"
                        placeholder="Example: 30"
                        className="w-full rounded-lg border px-3 py-2 text-sm"
                    />
                </div>
            </div>

            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}

            {success && (
                <p className="text-sm text-green-600">{success}</p>
            )}

            <button
                type="submit"
                disabled={loading || courses.length === 0 || branches.length === 0}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
                {loading ? "Creating Batch..." : "Create Batch"}
            </button>

            {courses.length === 0 && (
                <p className="text-sm text-amber-600">
                    No active courses available. Please create an active course first.
                </p>
            )}

            {branches.length === 0 && (
                <p className="text-sm text-amber-600">
                    No active training centres available.
                </p>
            )}
        </form>
    );
}

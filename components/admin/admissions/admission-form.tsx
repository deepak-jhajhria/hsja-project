
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Student = {
    id: string;
    admissionNo: string;
    user: {
        name: string;
        phone: string | null;
    };
};

type Batch = {
    id: string;
    name: string;
    code: string;
    course: {
        name: string;
        fees: string;
    };
    branch: {
        name: string;
    };
};

type AdmissionFormProps = {
    students: Student[];
    batches: Batch[];
};

export function AdmissionForm({
    students,
    batches,
}: AdmissionFormProps) {
    const router = useRouter();

    const [studentId, setStudentId] = useState("");
    const [batchId, setBatchId] = useState("");
    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (!studentId || !batchId) {
            setError("Please select a student and batch.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/admissions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    studentId,
                    batchId,
                    remarks,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                setError(result.error || "Admission creation failed.");
                return;
            }

            setStudentId("");
            setBatchId("");
            setRemarks("");

            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="mb-1 block text-sm font-medium">
                    Select Student *
                </label>

                <select
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                >
                    <option value="">Choose Student</option>

                    {students.map((student) => (
                        <option key={student.id} value={student.id}>
                            {student.user.name} ({student.admissionNo})
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Select Course Batch *
                </label>

                <select
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                    required
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                >
                    <option value="">Choose Batch</option>

                    {batches.map((batch) => (
                        <option key={batch.id} value={batch.id}>
                            {batch.course.name} - {batch.name} ({batch.branch.name})
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium">
                    Remarks
                </label>

                <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={3}
                    placeholder="Optional remarks"
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                />
            </div>

            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}

            <button
                type="submit"
                disabled={loading || students.length === 0 || batches.length === 0}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading ? "Processing..." : "Create Admission"}
            </button>

            {students.length === 0 && (
                <p className="text-sm text-amber-600">
                    No registered students available.
                </p>
            )}

            {batches.length === 0 && (
                <p className="text-sm text-amber-600">
                    No available batches found.
                </p>
            )}
        </form>
    );
}

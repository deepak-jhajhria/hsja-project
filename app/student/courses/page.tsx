
"use client";

import { useEffect, useState } from "react";

type Admission = {
  id: string;
  admissionNumber: string;
  status: string;
  courseFee: number;
  totalPaid: number;
  pendingFee: number;
  course: {
    name: string;
    code: string;
    durationMonths: number;
  };
  batch: {
    name: string;
    startDate: string;
    endDate: string;
  };
  branch: {
    name: string;
    city: string | null;
    district: string | null;
  };
};

export default function MyCoursesPage() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCourses() {
      try {
        const response = await fetch("/api/student/dashboard");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load courses");
        }

        setAdmissions(result.admissions || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadCourses();
  }, []);

  if (loading) {
    return <main className="p-8 text-gray-500">Loading courses...</main>;
  }

  if (error) {
    return <main className="p-8 text-red-600">{error}</main>;
  }

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
        <p className="mt-2 text-gray-500">
          View your enrolled courses and admission details.
        </p>
      </div>

      <div className="mb-6 rounded-xl border bg-white p-5">
        <p className="text-sm text-gray-500">Total Enrolled Courses</p>
        <p className="mt-2 text-3xl font-bold">{admissions.length}</p>
      </div>

      {admissions.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <h2 className="text-lg font-semibold">No Courses Found</h2>
          <p className="mt-2 text-sm text-gray-500">
            You have not enrolled in any course yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {admissions.map((admission) => (
            <div
              key={admission.id}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {admission.course.name}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Course Code: {admission.course.code}
                  </p>
                </div>

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  {admission.status}
                </span>
              </div>

              <div className="mt-6 space-y-3 border-t pt-5 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Batch</span>
                  <span className="font-medium">{admission.batch.name}</span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-medium">
                    {admission.course.durationMonths} Months
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Training Centre</span>
                  <span className="text-right font-medium">
                    {admission.branch.name}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Course Fee</span>
                  <span className="font-semibold">
                    ₹{admission.courseFee.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Paid Fee</span>
                  <span className="font-medium text-green-700">
                    ₹{admission.totalPaid.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Pending Fee</span>
                  <span className="font-medium text-red-600">
                    ₹{admission.pendingFee.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Admission Number</span>
                  <span className="text-right font-medium">
                    {admission.admissionNumber}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

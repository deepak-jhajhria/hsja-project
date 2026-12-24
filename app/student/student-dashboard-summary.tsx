
"use client";

import { useEffect, useState } from "react";

type DashboardData = {
  success: boolean;
  summary: {
    totalCourses: number;
    activeCourses: number;
    totalFees: number;
    totalPaid: number;
    pendingFees: number;
  };
  admissions: {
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
      city: string;
      district: string;
    };
  }[];
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function StudentDashboardSummary() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch("/api/student/dashboard");
        const result = await response.json();

        if (!response.ok || !result.success) {
          setError(result.message || "Unable to load dashboard.");
          return;
        }

        setData(result);
      } catch {
        setError("Something went wrong while loading dashboard.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return <p className="mt-8 text-gray-500">Loading dashboard...</p>;
  }

  if (error) {
    return <p className="mt-8 text-red-600">{error}</p>;
  }

  if (!data) return null;

  const cards = [
    { title: "Total Courses", value: data.summary.totalCourses },
    { title: "Active Courses", value: data.summary.activeCourses },
    { title: "Total Fees", value: formatCurrency(data.summary.totalFees) },
    { title: "Paid Fees", value: formatCurrency(data.summary.totalPaid) },
    { title: "Pending Fees", value: formatCurrency(data.summary.pendingFees) },
  ];

  return (
    <section className="mt-8 space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.title} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">{card.title}</p>
            <h2 className="mt-2 text-2xl font-bold">{card.value}</h2>
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold">My Courses</h2>

        {data.admissions.length === 0 ? (
          <div className="rounded-xl border p-6 text-gray-500">
            No courses enrolled yet.
          </div>
        ) : (
          <div className="space-y-4">
            {data.admissions.map((admission) => (
              <div key={admission.id} className="rounded-xl border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {admission.course.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Course Code: {admission.course.code}
                    </p>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700">
                    {admission.status}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <p>Batch: {admission.batch.name}</p>
                  <p>Duration: {admission.course.durationMonths} months</p>
                  <p>Centre: {admission.branch.name}</p>
                  <p>Admission No: {admission.admissionNumber}</p>
                  <p>Course Fee: {formatCurrency(admission.courseFee)}</p>
                  <p>Paid: {formatCurrency(admission.totalPaid)}</p>
                  <p className="font-semibold text-orange-600">
                    Pending: {formatCurrency(admission.pendingFee)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

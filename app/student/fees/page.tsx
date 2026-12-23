
"use client";

import { useEffect, useState } from "react";

type FeeData = {
  totalFees: number;
  totalPaid: number;
  pendingFees: number;
};

type Payment = {
  id: string;
  amount: number;
  method: string;
  status: string;
  receiptNumber: string | null;
  transactionReference: string | null;
  paidAt: string | null;
  createdAt: string;
  admissionNumber: string;
  batchName: string;
  courseName: string;
};

export default function MyFeesPage() {
  const [fees, setFees] = useState<FeeData | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFees() {
      try {
        const [dashboardResponse, paymentResponse] = await Promise.all([
          fetch("/api/student/dashboard"),
          fetch("/api/student/payments"),
        ]);

        const [dashboardResult, paymentResult] = await Promise.all([
          dashboardResponse.json(),
          paymentResponse.json(),
        ]);

        if (!dashboardResponse.ok || !dashboardResult.success) {
          throw new Error(
            dashboardResult.message || "Unable to load fees"
          );
        }

        if (!paymentResponse.ok || !paymentResult.success) {
          throw new Error(
            paymentResult.message || "Unable to load payment history"
          );
        }

        setFees({
          totalFees: dashboardResult.summary.totalFees,
          totalPaid: dashboardResult.summary.totalPaid,
          pendingFees: dashboardResult.summary.pendingFees,
        });

        setPayments(paymentResult.payments || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadFees();
  }, []);

  if (loading) {
    return <main className="p-8 text-gray-500">Loading fees...</main>;
  }

  if (error) {
    return <main className="p-8 text-red-600">{error}</main>;
  }

  const formatAmount = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-10">
      <h1 className="text-3xl font-bold text-gray-900">My Fees</h1>
      <p className="mt-2 text-gray-500">
        View your course fees and payment history.
      </p>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-gray-500">Total Fees</p>
          <h2 className="mt-3 text-2xl font-bold">
            {formatAmount(fees?.totalFees ?? 0)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-gray-500">Paid Amount</p>
          <h2 className="mt-3 text-2xl font-bold text-green-700">
            {formatAmount(fees?.totalPaid ?? 0)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <p className="text-sm text-gray-500">Pending Amount</p>
          <h2 className="mt-3 text-2xl font-bold text-red-600">
            {formatAmount(fees?.pendingFees ?? 0)}
          </h2>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border bg-white">
        <div className="border-b p-6">
          <h2 className="text-lg font-semibold">Payment History</h2>
          <p className="mt-1 text-sm text-gray-500">
            Your recorded payment transactions.
          </p>
        </div>

        {payments.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="font-semibold">No Payments Found</h3>
            <p className="mt-2 text-sm text-gray-500">
              No payment transactions have been recorded yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Reference</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="whitespace-nowrap px-5 py-4">
                      {formatDate(payment.paidAt || payment.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">{payment.courseName}</p>
                      <p className="text-xs text-gray-500">
                        {payment.batchName}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold">
                      {formatAmount(payment.amount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {payment.method}
                    </td>

                    <td className="px-5 py-4">
                      {payment.receiptNumber ||
                        payment.transactionReference ||
                        "—"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          payment.status === "COMPLETED"
                            ? "bg-green-100 text-green-700"
                            : payment.status === "PENDING"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}


"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type EmailChangeRequest = {
  id: string;
  newEmail: string;
  status: "PENDING";
  verifiedAt: string;
  createdAt: string;
  student: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    studentProfile: {
      admissionNo: string | null;
    } | null;
  };
};

export default function EmailChangeRequestsPage() {
  const [requests, setRequests] = useState<EmailChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState("");
  const [selectedRequest, setSelectedRequest] =
    useState<EmailChangeRequest | null>(null);
  const [action, setAction] = useState<"APPROVE" | "REJECT" | null>(null);
  const [remarks, setRemarks] = useState("");
  const [message, setMessage] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/admin/email-change-requests",
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load requests.");
      }

      setRequests(result.requests || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer the initial fetch so state updates happen outside the effect body.
    const timer = window.setTimeout(() => {
      void loadRequests();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRequests]);

  function openAction(
    request: EmailChangeRequest,
    selectedAction: "APPROVE" | "REJECT"
  ) {
    setSelectedRequest(request);
    setAction(selectedAction);
    setRemarks("");
    setMessage("");
    setError("");
  }

  function closeAction() {
    if (processingId) return;

    setSelectedRequest(null);
    setAction(null);
    setRemarks("");
  }

  async function submitAction() {
    if (!selectedRequest || !action) return;

    if (action === "REJECT" && !remarks.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    setProcessingId(selectedRequest.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/email-change-requests/${selectedRequest.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action,
            adminRemarks: remarks.trim() || undefined,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to process request.");
      }

      setMessage(result.message || "Request processed successfully.");
      setSelectedRequest(null);
      setAction(null);
      setRemarks("");

      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setProcessingId("");
    }
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <main className="mx-auto max-w-7xl p-6 md:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 text-sm text-gray-500">
            <Link href="/admin" className="hover:text-emerald-600">
              Admin Dashboard
            </Link>
            {" / "}Email Change Requests
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Email Change Requests
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review and manage student email change requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMessage("");
            void loadRequests();
          }}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh Requests"}
        </button>
      </div>

      {message && (
        <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          Pending Email Change Requests
        </p>
        <p className="mt-2 text-3xl font-bold text-gray-900">
          {requests.length}
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
          Loading email change requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <h2 className="font-semibold text-gray-800">
            No Pending Requests
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            There are currently no email change requests awaiting approval.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {requests.map((request) => (
            <div
              key={request.id}
              className="rounded-xl border border-gray-200 bg-white p-5 md:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {request.student.name}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Admission No:{" "}
                    {request.student.studentProfile?.admissionNo ||
                      "Not available"}
                  </p>
                </div>

                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  PENDING
                </span>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Current Email
                  </p>
                  <p className="mt-2 break-all font-medium text-gray-900">
                    {request.student.email || "Not available"}
                  </p>
                </div>

                <div className="rounded-lg bg-emerald-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-emerald-600">
                    Requested New Email
                  </p>
                  <p className="mt-2 break-all font-medium text-emerald-900">
                    {request.newEmail}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 text-sm text-gray-600 md:grid-cols-2">
                <p>
                  <span className="font-medium text-gray-800">Phone:</span>{" "}
                  {request.student.phone || "Not available"}
                </p>

                <p>
                  <span className="font-medium text-gray-800">
                    Request Date:
                  </span>{" "}
                  {formatDate(request.createdAt)}
                </p>

                <p>
                  <span className="font-medium text-gray-800">
                    Email Verified:
                  </span>{" "}
                  {formatDate(request.verifiedAt)}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => openAction(request, "APPROVE")}
                  disabled={!!processingId}
                  className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                >
                  Approve Request
                </button>

                <button
                  type="button"
                  onClick={() => openAction(request, "REJECT")}
                  disabled={!!processingId}
                  className="rounded-lg border border-red-300 px-5 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Reject Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedRequest && action && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-gray-900">
              {action === "APPROVE"
                ? "Approve Email Change"
                : "Reject Email Change"}
            </h2>

            <p className="mt-3 text-sm text-gray-600">
              Student:{" "}
              <span className="font-semibold">
                {selectedRequest.student.name}
              </span>
            </p>

            <p className="mt-2 break-all text-sm text-gray-600">
              New Email:{" "}
              <span className="font-semibold text-gray-900">
                {selectedRequest.newEmail}
              </span>
            </p>

            {action === "APPROVE" ? (
              <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                Approval will update the student&apos;s email in HSJA and Neon
                Auth. Confirm that you have reviewed this request.
              </div>
            ) : (
              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Rejection Reason
                </label>

                <textarea
                  value={remarks}
                  onChange={(event) => setRemarks(event.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="Enter reason for rejecting this request..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-red-500"
                />
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={closeAction}
                disabled={!!processingId}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={submitAction}
                disabled={
                  !!processingId ||
                  (action === "REJECT" && !remarks.trim())
                }
                className={`rounded-lg px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                  action === "APPROVE"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {processingId
                  ? "Processing..."
                  : action === "APPROVE"
                    ? "Confirm Approval"
                    : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

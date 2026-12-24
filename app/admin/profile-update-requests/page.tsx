
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  UserRoundCog,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

type ProfileRequest = {
  id: string;
  studentId: string;
  name: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  fatherName: string | null;
  motherName: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  postalCode: string | null;
  qualification: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminRemarks: string | null;
  createdAt: string;
  reviewedAt: string | null;
  student: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    studentProfile: {
      admissionNo: string;
      dateOfBirth: string | null;
      gender: string | null;
      fatherName: string | null;
      motherName: string | null;
      address: string | null;
      city: string | null;
      district: string | null;
      state: string | null;
      postalCode: string | null;
      qualification: string | null;
    } | null;
  };
};

const fields = [
  { key: "name", label: "Student Name" },
  { key: "phone", label: "Phone" },
  { key: "dateOfBirth", label: "Date of Birth" },
  { key: "gender", label: "Gender" },
  { key: "fatherName", label: "Father Name" },
  { key: "motherName", label: "Mother Name" },
  { key: "address", label: "Address" },
  { key: "city", label: "City" },
  { key: "district", label: "District" },
  { key: "state", label: "State" },
  { key: "postalCode", label: "PIN Code" },
  { key: "qualification", label: "Qualification" },
] as const;

function displayValue(value: string | null | undefined) {
  if (!value) return "-";

  if (
    /^\d{4}-\d{2}-\d{2}T/.test(value)
  ) {
    return new Date(value).toLocaleDateString("en-IN");
  }

  return value;
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    PENDING: "bg-yellow-100 text-yellow-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status as keyof typeof styles] ||
        "bg-gray-100 text-gray-700"
      }`}
    >
      {status}
    </span>
  );
}

export default function ProfileUpdateRequestsPage() {
  const [requests, setRequests] = useState<ProfileRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("ALL");
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/admin/profile-update-requests",
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load requests.");
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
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

  async function reviewRequest(
    requestId: string,
    action: "APPROVE" | "REJECT"
  ) {
    let adminRemarks = "";

    if (action === "APPROVE") {
      if (!window.confirm("Are you sure you want to approve this request?")) {
        return;
      }

      adminRemarks = window.prompt(
        "Enter approval remarks (optional):"
      ) || "";
    } else {
      const remarks = window.prompt(
        "Enter rejection reason (required):"
      );

      if (!remarks || !remarks.trim()) {
        alert("Rejection reason is required.");
        return;
      }

      adminRemarks = remarks.trim();
    }

    setProcessingId(requestId);

    try {
      const response = await fetch(
        `/api/admin/profile-update-requests/${requestId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action,
            adminRemarks,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to process request.");
      }

      alert(data.message);
      await loadRequests();
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setProcessingId(null);
    }
  }

  const filteredRequests = requests.filter((request) => {
    return filter === "ALL" || request.status === filter;
  });

  const pendingCount = requests.filter(
    (item) => item.status === "PENDING"
  ).length;

  const approvedCount = requests.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const rejectedCount = requests.filter(
    (item) => item.status === "REJECTED"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Student Profile Update Requests
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Review and manage student profile change requests.
          </p>
        </div>

        <button
          onClick={loadRequests}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <UserRoundCog className="text-emerald-600" />
            <p className="text-sm text-gray-500">Total Requests</p>
          </div>
          <p className="mt-3 text-2xl font-bold">{requests.length}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <Clock className="text-yellow-600" />
            <p className="text-sm text-gray-500">Pending</p>
          </div>
          <p className="mt-3 text-2xl font-bold">{pendingCount}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-600" />
            <p className="text-sm text-gray-500">Approved</p>
          </div>
          <p className="mt-3 text-2xl font-bold">{approvedCount}</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center gap-3">
            <XCircle className="text-red-600" />
            <p className="text-sm text-gray-500">Rejected</p>
          </div>
          <p className="mt-3 text-2xl font-bold">{rejectedCount}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filter === status
                ? "bg-emerald-700 text-white"
                : "border bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {status === "ALL" ? "All Requests" : status}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border bg-white p-10 text-center text-sm text-gray-500">
          Loading profile requests...
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center">
          <UserRoundCog size={40} className="mx-auto text-gray-400" />
          <h3 className="mt-3 font-semibold text-gray-800">
            No Requests Found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            No requests available in this category.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredRequests.map((request) => {
            const current = request.student.studentProfile;

            return (
              <div
                key={request.id}
                className="overflow-hidden rounded-xl border bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {request.student.name}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {current?.admissionNo || "-"} ·{" "}
                      {request.student.email || "-"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Submitted:{" "}
                      {new Date(request.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>

                  <StatusBadge status={request.status} />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="px-5 py-3">Field</th>
                        <th className="px-5 py-3">Current Details</th>
                        <th className="px-5 py-3">Requested Details</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {fields.map((field) => {
                        const oldValue =
                          field.key === "name"
                            ? request.student.name
                            : field.key === "phone"
                              ? request.student.phone
                              : current?.[field.key] ?? null;

                        const newValue = request[field.key];

                        return (
                          <tr key={field.key}>
                            <td className="px-5 py-3 font-medium text-gray-700">
                              {field.label}
                            </td>
                            <td className="px-5 py-3 text-gray-500">
                              {displayValue(oldValue)}
                            </td>
                            <td className="px-5 py-3 font-medium text-gray-900">
                              {displayValue(newValue)}
                              {oldValue !== newValue && (
                                <span className="ml-2 rounded bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
                                  Changed
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {request.adminRemarks && (
                  <div className="border-t bg-gray-50 px-5 py-3 text-sm">
                    <span className="font-medium text-gray-700">
                      Admin Remarks:
                    </span>{" "}
                    <span className="text-gray-600">
                      {request.adminRemarks}
                    </span>
                  </div>
                )}

                {request.status === "PENDING" && (
                  <div className="flex flex-wrap justify-end gap-3 border-t px-5 py-4">
                    <button
                      onClick={() =>
                        reviewRequest(request.id, "REJECT")
                      }
                      disabled={processingId === request.id}
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Reject
                    </button>

                    <button
                      onClick={() =>
                        reviewRequest(request.id, "APPROVE")
                      }
                      disabled={processingId === request.id}
                      className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      {processingId === request.id
                        ? "Processing..."
                        : "Approve"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

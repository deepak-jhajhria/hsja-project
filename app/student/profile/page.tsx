
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudentDocuments } from "@/components/student/student-documents";

type ProfileData = {
  name: string;
  admissionNo: string;
  email: string | null;
  phone: string | null;
  status: string;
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
  admissions: {
    id: string;
    admissionNumber: string;
    status: string;
    course: {
      name: string;
      code: string;
    };
    batch: {
      name: string;
    };
    branch: {
      name: string;
      city: string | null;
      district: string | null;
    };
  }[];
};

export default function MyProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/student/dashboard");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load profile");
        }

        setProfile({
          ...result.student,
          admissions: result.admissions,
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return <main className="p-8 text-gray-500">Loading profile...</main>;
  }

  if (error || !profile) {
    return (
      <main className="p-8 text-red-600">
        {error || "Profile not found"}
      </main>
    );
  }

  function formatDate(date: string | null) {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="mx-auto max-w-5xl p-6 md:p-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            My Profile
          </h1>
          <p className="mt-2 text-gray-500">
            View your personal and admission information.
          </p>
        </div>

        <Link
          href="/student/profile/edit"
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Edit Profile
        </Link>
      </div>

      {/* Personal Information */}
      <div className="mt-8 rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Personal Information
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Info label="Student Name" value={profile.name} />
          <Info label="Email Address" value={profile.email} />
          <Info label="Phone Number" value={profile.phone} />
          <Info label="Admission Number" value={profile.admissionNo} />
          <Info label="Account Status" value={profile.status} />
          <Info
            label="Date of Birth"
            value={formatDate(profile.dateOfBirth)}
          />
          <Info label="Gender" value={profile.gender} />
          <Info label="Father's Name" value={profile.fatherName} />
          <Info label="Mother's Name" value={profile.motherName} />
          <Info label="Qualification" value={profile.qualification} />
        </div>
      </div>

      {/* Address Information */}
      <div className="mt-8 rounded-xl border bg-white p-6">
        <h2 className="text-lg font-semibold">
          Address Information
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Info label="Full Address" value={profile.address} />
          <Info label="City / Village" value={profile.city} />
          <Info label="District" value={profile.district} />
          <Info label="State" value={profile.state} />
          <Info label="PIN Code" value={profile.postalCode} />
        </div>
      </div>

      {/* Admission Information */}
      <div className="mt-8">
        <h2 className="mb-5 text-xl font-semibold">
          Admission Information
        </h2>

        {profile.admissions.length === 0 ? (
          <div className="rounded-xl border bg-white p-6 text-gray-500">
            No admission information found.
          </div>
        ) : (
          <div className="space-y-5">
            {profile.admissions.map((admission) => (
              <div
                key={admission.id}
                className="rounded-xl border bg-white p-6"
              >
                <h3 className="text-lg font-bold">
                  {admission.course.name}
                </h3>

                <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
                  <Info
                    label="Course Code"
                    value={admission.course.code}
                  />

                  <Info
                    label="Batch"
                    value={admission.batch.name}
                  />

                  <Info
                    label="Training Centre"
                    value={admission.branch.name}
                  />

                  <Info
                    label="Admission Status"
                    value={admission.status}
                  />

                  <Info
                    label="Admission Number"
                    value={admission.admissionNumber}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student Documents */}
      <StudentDocuments />
    </main>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 font-medium text-gray-900">
        {value || "Not provided"}
      </p>
    </div>
  );
}

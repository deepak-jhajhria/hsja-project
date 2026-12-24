
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudentDocuments } from "@/components/student/student-documents";

type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  admissionNo: string;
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
};

const initialForm: ProfileForm = {
  name: "",
  email: "",
  phone: "",
  admissionNo: "",
  dateOfBirth: "",
  gender: "",
  fatherName: "",
  motherName: "",
  address: "",
  city: "",
  district: "",
  state: "",
  postalCode: "",
  qualification: "",
};

export default function EditStudentProfilePage() {
  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Email change state
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailRequestSubmitted, setEmailRequestSubmitted] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/student/dashboard");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load profile.");
        }

        const student = result.student;

        setForm({
          name: student.name || "",
          email: student.email || "",
          phone: student.phone || "",
          admissionNo: student.admissionNo || "",
          dateOfBirth: student.dateOfBirth
            ? new Date(student.dateOfBirth).toISOString().split("T")[0]
            : "",
          gender: student.gender || "",
          fatherName: student.fatherName || "",
          motherName: student.motherName || "",
          address: student.address || "",
          city: student.city || "",
          district: student.district || "",
          state: student.state || "",
          postalCode: student.postalCode || "",
          qualification: student.qualification || "",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Student name is required.");
      return;
    }

    if (form.postalCode && !/^\d{6}$/.test(form.postalCode)) {
      setError("PIN code must contain exactly 6 digits.");
      return;
    }

    const requestedChanges = {
      name: form.name,
      phone: form.phone,
      dateOfBirth: form.dateOfBirth || null,
      gender: form.gender,
      fatherName: form.fatherName,
      motherName: form.motherName,
      address: form.address,
      city: form.city,
      district: form.district,
      state: form.state,
      postalCode: form.postalCode,
      qualification: form.qualification,
    };

    setSubmitting(true);

    try {
      const response = await fetch("/api/student/profile-update", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestedChanges),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to submit request.");
      }

      setSuccess(result.message || "Profile update request submitted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendOtp() {
    setEmailError("");
    setEmailMessage("");

    const normalizedEmail = newEmail.trim().toLowerCase();

    if (!normalizedEmail) {
      setEmailError("Please enter your new email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    if (normalizedEmail === form.email.trim().toLowerCase()) {
      setEmailError("This is already your current email address.");
      return;
    }

    setSendingOtp(true);

    try {
      const response = await fetch(
        "/api/student/email-change/send-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: normalizedEmail,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to send OTP.");
      }

      setNewEmail(normalizedEmail);
      setOtp("");
      setOtpSent(true);
      setEmailMessage(
        result.message || "OTP sent to your new email address."
      );
    } catch (err) {
      setEmailError(
        err instanceof Error ? err.message : "Unable to send OTP."
      );
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleVerifyOtp() {
    setEmailError("");
    setEmailMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setEmailError("Please enter the 6-digit OTP.");
      return;
    }

    setVerifyingOtp(true);

    try {
      const response = await fetch(
        "/api/student/email-change/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: newEmail.trim().toLowerCase(),
            otp,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "OTP verification failed.");
      }

      setEmailRequestSubmitted(true);
      setOtpSent(false);
      setOtp("");
      setEmailMessage(
        result.message ||
          "Email verified. Your request has been submitted for admin approval."
      );
    } catch (err) {
      setEmailError(
        err instanceof Error ? err.message : "OTP verification failed."
      );
    } finally {
      setVerifyingOtp(false);
    }
  }

  if (loading) {
    return (
      <main className="p-6 md:p-10">
        <p className="text-gray-500">Loading profile...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-6 md:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Edit Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Submit your updated information for admin approval.
          </p>
        </div>

        <Link
          href="/student/profile"
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Back to Profile
        </Link>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Existing profile update form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-xl border border-gray-200 bg-white p-6"
      >
        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Account Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Student Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <Field
              label="Current Email Address"
              name="email"
              value={form.email}
              readOnly
            />

            <Field
              label="Phone Number"
              name="phone"
              value={form.phone}
              onChange={handleChange}
            />

            <Field
              label="Admission Number"
              name="admissionNo"
              value={form.admissionNo}
              readOnly
            />
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Personal Information
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={form.dateOfBirth}
              onChange={handleChange}
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Gender
              </label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <Field
              label="Father's Name"
              name="fatherName"
              value={form.fatherName}
              onChange={handleChange}
            />

            <Field
              label="Mother's Name"
              name="motherName"
              value={form.motherName}
              onChange={handleChange}
            />

            <Field
              label="Qualification"
              name="qualification"
              value={form.qualification}
              onChange={handleChange}
            />
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Address Information
          </h2>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Address
              </label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="City / Village"
                name="city"
                value={form.city}
                onChange={handleChange}
              />

              <Field
                label="District"
                name="district"
                value={form.district}
                onChange={handleChange}
              />

              <Field
                label="State"
                name="state"
                value={form.state}
                onChange={handleChange}
              />

              <Field
                label="PIN Code"
                name="postalCode"
                value={form.postalCode}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
          Your existing profile will not change immediately. The updated
          information will be applied only after admin approval.
        </div>

        <button
          type="submit"
          disabled={submitting || !!success}
          className="w-full rounded-lg bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? "Submitting..."
            : success
              ? "Request Submitted"
              : "Submit Update Request"}
        </button>
      </form>

      {/* Separate email change request */}
      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Change Email Address
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Verify your new email address and submit it for admin approval.
          </p>
        </div>

        {emailRequestSubmitted ? (
          <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="font-semibold text-green-800">
              Email Change Request Submitted
            </p>
            <p className="mt-2 text-sm text-green-700">
              New email: {newEmail}
            </p>
            <p className="mt-2 text-sm text-green-700">
              Your request is awaiting admin approval. Your current email
              will remain active until approval.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Current Email
              </label>
              <input
                type="email"
                value={form.email}
                readOnly
                className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                New Email Address
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(event) => {
                  setNewEmail(event.target.value);
                  setOtpSent(false);
                  setOtp("");
                  setEmailError("");
                  setEmailMessage("");
                }}
                disabled={otpSent || sendingOtp || verifyingOtp}
                placeholder="Enter your new email address"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 disabled:bg-gray-100"
              />
            </div>

            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sendingOtp || !newEmail.trim()}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sendingOtp ? "Sending OTP..." : "Send Verification OTP"}
              </button>
            ) : (
              <>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(event) =>
                      setOtp(
                        event.target.value.replace(/\D/g, "").slice(0, 6)
                      )
                    }
                    placeholder="Enter OTP"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm tracking-widest outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={verifyingOtp || otp.length !== 6}
                    className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {verifyingOtp ? "Verifying..." : "Verify OTP & Submit Request"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                      setEmailError("");
                      setEmailMessage("");
                    }}
                    disabled={verifyingOtp}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Change Email
                  </button>
                </div>
              </>
            )}

            {emailError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {emailError}
              </div>
            )}

            {emailMessage && (
              <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
                {emailMessage}
              </div>
            )}

            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              Your email will not change immediately after OTP verification.
              The admin must approve your request first.
            </div>
          </div>
        )}
      </section>
      <StudentDocuments />
    </main>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  readOnly = false,
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange?: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  type?: string;
  readOnly?: boolean;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        required={required}
        className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 read-only:bg-gray-100 read-only:text-gray-500"
      />
    </div>
  );
}

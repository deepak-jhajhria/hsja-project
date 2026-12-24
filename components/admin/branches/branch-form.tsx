
"use client";

import { useState } from "react";

export function BranchForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    code: "",
    type: "TRAINING_CENTRE",
    address: "",
    city: "",
    district: "",
    state: "Haryana",
    postalCode: "",
    phone: "",
    email: "",
  });

  function updateField(field: keyof typeof form, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/branches", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Centre creation failed");
        return;
      }

      setMessage("Training Centre created successfully!");

      setForm({
        name: "",
        code: "",
        type: "TRAINING_CENTRE",
        address: "",
        city: "",
        district: "",
        state: "Haryana",
        postalCode: "",
        phone: "",
        email: "",
      });

      setOpen(false);
      window.location.reload();
    } catch {
      setMessage("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setMessage("");
        }}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        + Add Training Centre
      </button>

      {message && (
        <p className="mt-3 text-sm text-red-600">{message}</p>
      )}

      {open && (
        <div className="mt-4 rounded-xl border bg-white p-6">
          <h3 className="mb-5 text-lg font-semibold text-gray-900">
            Create New Training Centre
          </h3>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 md:grid-cols-2"
          >
            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Centre Name"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <input
              required
              value={form.code}
              onChange={(e) =>
                updateField("code", e.target.value.toUpperCase())
              }
              placeholder="Centre Code (e.g. HSJA-HSR-001)"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <select
              value={form.type}
              onChange={(e) => updateField("type", e.target.value)}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              <option value="TRAINING_CENTRE">Training Centre</option>
              <option value="HEAD_OFFICE">Head Office</option>
            </select>

            <input
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="Contact Phone"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <input
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="Email Address"
              type="email"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <input
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="Full Address"
              className="rounded-lg border px-3 py-2 text-sm md:col-span-2"
            />

            <input
              value={form.city}
              onChange={(e) => updateField("city", e.target.value)}
              placeholder="City / Village"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <input
              value={form.district}
              onChange={(e) => updateField("district", e.target.value)}
              placeholder="District"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <input
              value={form.state}
              onChange={(e) => updateField("state", e.target.value)}
              placeholder="State"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <input
              value={form.postalCode}
              onChange={(e) => updateField("postalCode", e.target.value)}
              placeholder="PIN Code"
              className="rounded-lg border px-3 py-2 text-sm"
            />

            <div className="flex gap-2 md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Training Centre"}
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

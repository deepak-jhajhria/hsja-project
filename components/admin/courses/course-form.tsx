"use client";

import { useState } from "react";

type Category = {
  id: string;
  name: string;
};

export function CourseForm({
  categories,
}: {
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const initialForm = {
    name: "",
    code: "",
    categoryId: "",
    description: "",
    syllabus: "",
    prerequisites: "",
    learningOutcomes: "",
    durationMonths: "",
    fees: "",
    metaTitle: "",
    metaDescription: "",
    ogTitle: "",
    ogDescription: "",
    ogImageUrl: "",
  };

  const [form, setForm] = useState(initialForm);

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
      const response = await fetch("/api/courses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          durationMonths: Number(form.durationMonths),
          fees: Number(form.fees),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Course creation failed");
        return;
      }

      setForm(initialForm);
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
        onClick={() => setOpen(!open)}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        + Add New Course
      </button>

      {open && (
        <div className="mt-5 rounded-xl border bg-white p-6">
          <h3 className="mb-5 text-lg font-semibold">
            Create New Course
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              required
              placeholder="Course Name"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            />

            <input
              required
              placeholder="Course Code"
              value={form.code}
              onChange={(e) => updateField("code", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            />

            <select
              required
              value={form.categoryId}
              onChange={(e) => updateField("categoryId", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <textarea
              placeholder="Course Description"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
              className="w-full rounded-lg border px-3 py-2"
            />

            <textarea
              placeholder="Course Syllabus (Topics, Modules, etc.)"
              value={form.syllabus}
              onChange={(e) => updateField("syllabus", e.target.value)}
              rows={5}
              className="w-full rounded-lg border px-3 py-2"
            />

            {/* Course Requirements */}
            <div className="space-y-4 rounded-xl border border-purple-200 bg-purple-50/50 p-5">
              <div>
                <h4 className="font-semibold text-gray-900">
                  Course Requirements
                </h4>
                <p className="mt-1 text-sm text-gray-600">
                  Add the eligibility requirements and skills students will
                  gain after completing this course.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  Prerequisites
                </label>

                <textarea
                  value={form.prerequisites}
                  onChange={(e) =>
                    updateField("prerequisites", e.target.value)
                  }
                  rows={4}
                  placeholder={
                    "Example:\nBasic reading and writing ability\nInterest in learning computers\nNo prior computer knowledge required"
                  }
                  className="w-full rounded-lg border bg-white px-3 py-2"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Write each requirement on a separate line.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-800">
                  Learning Outcomes
                </label>

                <textarea
                  value={form.learningOutcomes}
                  onChange={(e) =>
                    updateField("learningOutcomes", e.target.value)
                  }
                  rows={5}
                  placeholder={
                    "Example:\nUnderstand computer fundamentals\nCreate documents using MS Word\nWork with spreadsheets in MS Excel\nCreate presentations using PowerPoint\nUse the internet and email safely"
                  }
                  className="w-full rounded-lg border bg-white px-3 py-2"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Write each learning outcome on a separate line.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                type="number"
                min="1"
                placeholder="Duration (Months)"
                value={form.durationMonths}
                onChange={(e) =>
                  updateField("durationMonths", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2"
              />

              <input
                required
                type="number"
                min="0"
                step="0.01"
                placeholder="Course Fees (₹)"
                value={form.fees}
                onChange={(e) => updateField("fees", e.target.value)}
                className="w-full rounded-lg border px-3 py-2"
              />
            </div>

            {/* SEO Settings */}
            <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
              <div>
                <h4 className="font-semibold text-gray-900">
                  SEO Settings
                </h4>
                <p className="mt-1 text-sm text-gray-500">
                  Help search engines understand your course.
                </p>
              </div>

              <input
                placeholder="SEO Title"
                maxLength={200}
                value={form.metaTitle}
                onChange={(e) => updateField("metaTitle", e.target.value)}
                className="w-full rounded-lg border bg-white px-3 py-2"
              />

              <textarea
                placeholder="SEO Meta Description"
                maxLength={500}
                rows={3}
                value={form.metaDescription}
                onChange={(e) =>
                  updateField("metaDescription", e.target.value)
                }
                className="w-full rounded-lg border bg-white px-3 py-2"
              />

              <div className="border-t border-emerald-200 pt-4">
                <h4 className="mb-3 font-semibold text-gray-900">
                  Social Sharing (Open Graph)
                </h4>

                <input
                  placeholder="Social Sharing Title"
                  maxLength={200}
                  value={form.ogTitle}
                  onChange={(e) => updateField("ogTitle", e.target.value)}
                  className="mb-3 w-full rounded-lg border bg-white px-3 py-2"
                />

                <textarea
                  placeholder="Social Sharing Description"
                  maxLength={500}
                  rows={3}
                  value={form.ogDescription}
                  onChange={(e) =>
                    updateField("ogDescription", e.target.value)
                  }
                  className="mb-3 w-full rounded-lg border bg-white px-3 py-2"
                />

                <input
                  type="url"
                  placeholder="Social Sharing Image URL (https://...)"
                  value={form.ogImageUrl}
                  onChange={(e) => updateField("ogImageUrl", e.target.value)}
                  className="w-full rounded-lg border bg-white px-3 py-2"
                />
              </div>
            </div>

            <p className="text-sm text-gray-500">
              New courses will be saved as DRAFT.
            </p>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading || categories.length === 0}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-white disabled:opacity-50"
              >
                {loading ? "Saving..." : "Save Course"}
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border px-5 py-2"
              >
                Cancel
              </button>
            </div>

            {message && (
              <p className="text-sm text-red-600">{message}</p>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
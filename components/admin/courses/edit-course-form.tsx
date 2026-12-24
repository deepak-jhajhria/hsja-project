"use client";

import { useState } from "react";

type Category = {
  id: string;
  name: string;
};

type Course = {
  id: string;
  name: string;
  code: string;
  categoryId: string;
  description: string | null;
  syllabus: string | null;
  prerequisites: string | null;
  learningOutcomes: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  durationMonths: number;
  fees: number;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";
};

export function EditCourseForm({
  course,
  categories,
}: {
  course: Course;
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: course.name,
    code: course.code,
    categoryId: course.categoryId,
    description: course.description || "",
    syllabus: course.syllabus || "",
    prerequisites: course.prerequisites || "",
    learningOutcomes: course.learningOutcomes || "",
    durationMonths: String(course.durationMonths),
    fees: String(course.fees),
    status: course.status,

    metaTitle: course.metaTitle || "",
    metaDescription: course.metaDescription || "",
    ogTitle: course.ogTitle || "",
    ogDescription: course.ogDescription || "",
    ogImageUrl: course.ogImageUrl || "",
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
      const response = await fetch(`/api/courses/${course.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          code: form.code,
          categoryId: form.categoryId,
          description: form.description,
          syllabus: form.syllabus,
          prerequisites: form.prerequisites,
          learningOutcomes: form.learningOutcomes,
          durationMonths: Number(form.durationMonths),
          fees: Number(form.fees),
          status: form.status,

          metaTitle: form.metaTitle,
          metaDescription: form.metaDescription,
          ogTitle: form.ogTitle,
          ogDescription: form.ogDescription,
          ogImageUrl: form.ogImageUrl,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Course update failed");
        return;
      }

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
        className="rounded-md border border-emerald-600 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
      >
        Edit
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-xl bg-white p-6"
          >
            <h3 className="text-lg font-semibold">Edit Course</h3>

            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Course Name"
            />

            <input
              required
              value={form.code}
              onChange={(e) => updateField("code", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Course Code"
            />

            <select
              required
              value={form.categoryId}
              onChange={(e) => updateField("categoryId", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Course Description"
              rows={3}
            />

            <textarea
              value={form.syllabus}
              onChange={(e) => updateField("syllabus", e.target.value)}
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Course Syllabus (Topics, Modules, etc.)"
              rows={5}
            />

            {/* Course Requirements */}
            <div className="space-y-4 rounded-xl border border-purple-200 bg-purple-50/50 p-5">
              <div>
                <h4 className="font-semibold text-gray-900">
                  Course Requirements
                </h4>
                <p className="mt-1 text-sm text-gray-600">
                  Update eligibility requirements and expected learning
                  outcomes.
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
                  placeholder="Write each requirement on a separate line."
                  className="w-full rounded-lg border bg-white px-3 py-2"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Each line will appear as a separate point on the public
                  course page.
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
                  placeholder="Write each learning outcome on a separate line."
                  className="w-full rounded-lg border bg-white px-3 py-2"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Add the skills and knowledge students will gain after
                  completing this course.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                required
                type="number"
                min="1"
                value={form.durationMonths}
                onChange={(e) =>
                  updateField("durationMonths", e.target.value)
                }
                className="w-full rounded-lg border px-3 py-2"
                placeholder="Duration"
              />

              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.fees}
                onChange={(e) => updateField("fees", e.target.value)}
                className="w-full rounded-lg border px-3 py-2"
                placeholder="Fees"
              />
            </div>

            {/* SEO Settings */}
            <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
              <div>
                <h4 className="font-semibold text-gray-900">
                  SEO Settings
                </h4>
                <p className="mt-1 text-sm text-gray-500">
                  Search engine metadata for this course.
                </p>
              </div>

              <input
                maxLength={200}
                value={form.metaTitle}
                onChange={(e) => updateField("metaTitle", e.target.value)}
                className="w-full rounded-lg border bg-white px-3 py-2"
                placeholder="SEO Title"
              />

              <textarea
                maxLength={500}
                rows={3}
                value={form.metaDescription}
                onChange={(e) =>
                  updateField("metaDescription", e.target.value)
                }
                className="w-full rounded-lg border bg-white px-3 py-2"
                placeholder="SEO Meta Description"
              />

              <div className="border-t border-emerald-200 pt-4">
                <h4 className="mb-3 font-semibold text-gray-900">
                  Social Sharing (Open Graph)
                </h4>

                <input
                  maxLength={200}
                  value={form.ogTitle}
                  onChange={(e) => updateField("ogTitle", e.target.value)}
                  className="mb-3 w-full rounded-lg border bg-white px-3 py-2"
                  placeholder="Social Sharing Title"
                />

                <textarea
                  maxLength={500}
                  rows={3}
                  value={form.ogDescription}
                  onChange={(e) =>
                    updateField("ogDescription", e.target.value)
                  }
                  className="mb-3 w-full rounded-lg border bg-white px-3 py-2"
                  placeholder="Social Sharing Description"
                />

                <input
                  type="url"
                  value={form.ogImageUrl}
                  onChange={(e) => updateField("ogImageUrl", e.target.value)}
                  className="w-full rounded-lg border bg-white px-3 py-2"
                  placeholder="Social Sharing Image URL (https://...)"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Course Status
              </label>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as typeof form.status,
                  })
                }
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            {message && (
              <p className="text-sm text-red-600">{message}</p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border px-4 py-2"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-white disabled:opacity-50"
              >
                {loading ? "Updating..." : "Update Course"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
"use client";

import { useMemo, useState } from "react";
import { EditCourseForm } from "@/components/admin/courses/edit-course-form";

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
  durationMonths: number;
  fees: number;
  status: "DRAFT" | "ACTIVE" | "INACTIVE";

  // SEO fields
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;

  category: Category;
};

export function CourseFilters({
  courses,
  categories,
}: {
  courses: Course[];
  categories: Category[];
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        course.name.toLowerCase().includes(searchTerm) ||
        course.code.toLowerCase().includes(searchTerm);

      const matchesStatus = !status || course.status === status;

      const matchesCategory =
        !categoryId || course.categoryId === categoryId;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [courses, search, status, categoryId]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search course name or code..."
          className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">All Categories</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {/* Courses Table */}
      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="border-b px-5 py-4">
          <h3 className="font-semibold text-gray-900">
            All Courses ({filteredCourses.length})
          </h3>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No matching courses found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Duration</th>
                  <th className="px-5 py-3">Fees</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredCourses.map((course) => (
                  <tr key={course.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {course.name}
                      </p>

                      <p className="text-xs text-gray-500">
                        {course.code}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {course.category.name}
                    </td>

                    <td className="px-5 py-4">
                      {course.durationMonths} Months
                    </td>

                    <td className="px-5 py-4 font-medium">
                      {formatCurrency(Number(course.fees))}
                    </td>

                    <td className="px-5 py-4">
                      {course.status}
                    </td>

                    <td className="px-5 py-4">
                      <EditCourseForm
                        course={{
                          id: course.id,
                          name: course.name,
                          code: course.code,
                          categoryId: course.categoryId,
                          description: course.description,
                          syllabus: course.syllabus,
                          prerequisites: course.prerequisites,
                          learningOutcomes: course.learningOutcomes,
                          durationMonths: course.durationMonths,
                          fees: Number(course.fees),
                          status: course.status,

                          // SEO fields
                          metaTitle: course.metaTitle,
                          metaDescription: course.metaDescription,
                          ogTitle: course.ogTitle,
                          ogDescription: course.ogDescription,
                          ogImageUrl: course.ogImageUrl,
                        }}
                        categories={categories}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
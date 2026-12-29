"use client";

import { useMemo, useState } from "react";
import { EditCourseForm } from "@/components/admin/courses/edit-course-form";
import { Badge, Card, CardContent, CardHeader, CardTitle, FormField, Input, SelectField, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui";

type Category = { id: string; name: string };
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
  metaTitle: string | null;
  metaDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  category: Category;
};

export function CourseFilters({ courses, categories }: { courses: Course[]; categories: Category[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const searchTerm = search.toLowerCase();
      const matchesSearch = course.name.toLowerCase().includes(searchTerm) || course.code.toLowerCase().includes(searchTerm);
      const matchesStatus = !status || course.status === status;
      const matchesCategory = !categoryId || course.categoryId === categoryId;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [courses, search, status, categoryId]);

  const formatCurrency = (amount: number) => new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

  return (
    <div className="grid min-w-0 gap-4">
      <Card>
        <CardContent className="grid min-w-0 gap-3 pt-5 md:grid-cols-3">
          <FormField id="course-search" label="Search courses">
            <Input id="course-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or code…" />
          </FormField>
          <SelectField id="course-category-filter" name="category" label="Category" value={categoryId} onValueChange={(value) => setCategoryId(value || "")} options={[{ value: "", label: "All categories" }, ...categories.map((category) => ({ value: category.id, label: category.name }))]} />
          <SelectField id="course-status-filter" name="status" label="Status" value={status} onValueChange={(value) => setStatus(value || "")} options={[{ value: "", label: "All statuses" }, { value: "DRAFT", label: "Draft" }, { value: "ACTIVE", label: "Active" }, { value: "INACTIVE", label: "Inactive" }]} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>All courses ({filteredCourses.length})</CardTitle></CardHeader>
        <CardContent className="min-w-0">
          {filteredCourses.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No matching courses found.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Fees</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCourses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>
                        <strong className="block font-medium">{course.name}</strong>
                        <span className="text-xs text-muted-foreground">{course.code}</span>
                      </TableCell>
                      <TableCell>{course.category.name}</TableCell>
                      <TableCell>{course.durationMonths} months</TableCell>
                      <TableCell className="font-medium">{formatCurrency(Number(course.fees))}</TableCell>
                      <TableCell>
                        <Badge variant={course.status === "ACTIVE" ? "success" : course.status === "DRAFT" ? "warning" : "secondary"}>{course.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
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
                            metaTitle: course.metaTitle,
                            metaDescription: course.metaDescription,
                            ogTitle: course.ogTitle,
                            ogDescription: course.ogDescription,
                            ogImageUrl: course.ogImageUrl,
                          }}
                          categories={categories}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

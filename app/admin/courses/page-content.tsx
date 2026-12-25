
import { prisma } from "@/lib/prisma";
import { BookOpen } from "lucide-react";
import { CourseForm } from "@/components/admin/courses/course-form";
import { CategoryForm } from "@/components/admin/courses/category-form";
import { CourseFilters } from "@/components/admin/courses/course-filters";

export default async function CoursesPage() {
    const courses = await prisma.course.findMany({
        include: {
            category: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const categories = await prisma.courseCategory.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: "asc",
        },
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                    <CategoryForm />
                    <CourseForm categories={categories} />
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        Courses Management
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage all HSJA courses from one place.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-emerald-700">
                    <BookOpen size={20} />
                    <span className="text-sm font-medium">
                        {courses.length} Courses
                    </span>
                </div>
            </div>

            <CourseFilters
                courses={courses.map((course) => ({
                    ...course,
                    fees: Number(course.fees),
                }))}
                categories={categories}
            />
        </div>
    );
}

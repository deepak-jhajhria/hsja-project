import {staticPageMetadata} from "@/lib/brand-metadata";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  GraduationCap,
  ArrowRight,
  Clock,
  IndianRupee,
  BookOpen,
} from "lucide-react";

async function CoursesList() {
  await connection();

  const courses = await prisma.course.findMany({
    where: {
      status: "ACTIVE",
    },
    include: {
      category: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (courses.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center">
        <BookOpen className="mx-auto mb-4 h-12 w-12 text-gray-400" />
        <h2 className="text-xl font-semibold text-primary">
          Courses Coming Soon
        </h2>
        <p className="mt-2 text-[#65736D]">
          New courses will be announced soon. Please check again later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <article
          key={course.id}
          className="flex flex-col rounded-xl border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
            <GraduationCap className="h-7 w-7 text-primary" />
          </div>

          <p className="mb-2 text-sm font-medium text-primary">
            {course.category.name}
          </p>

          <h2 className="text-xl font-bold text-primary">
            {course.name}
          </h2>

          <p className="mt-3 flex-1 text-sm leading-6 text-[#65736D]">
            {course.description || "Learn practical skills with HSJA."}
          </p>

          <div className="mt-5 space-y-3 border-t pt-4">
            <div className="flex items-center gap-2 text-sm text-[#65736D]">
              <Clock className="h-4 w-4" />
              <span>Duration: {course.durationMonths} months</span>
            </div>

            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <IndianRupee className="h-4 w-4" />
              <span>
                {Number(course.fees).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <Link
            href={`/courses/${encodeURIComponent(course.code)}`}
            className="mt-6 flex items-center justify-center gap-2 rounded-lg border border-primary px-4 py-3 text-sm font-semibold text-primary transition hover:bg-secondary"
          >
            View Course Details
            <BookOpen className="h-4 w-4" />
          </Link>

          <Link
            href="/admission"
            className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#205646]"
          >
            Apply for Admission
            <ArrowRight className="h-4 w-4" />
          </Link>
        </article>
      ))}
    </div>
  );
}

function CoursesLoading() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-80 animate-pulse rounded-xl border bg-white p-6"
        >
          <div className="h-12 w-12 rounded-lg bg-gray-200" />
          <div className="mt-5 h-4 w-1/3 rounded bg-gray-200" />
          <div className="mt-4 h-6 w-2/3 rounded bg-gray-200" />
          <div className="mt-4 h-4 w-full rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

function CoursesPageOriginal() {
  return (
    <main className="min-h-screen bg-background px-4 py-16 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <GraduationCap className="mx-auto mb-4 h-16 w-16 text-primary" />

          <h1 className="text-4xl font-bold text-primary">
            Our Courses
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-[#65736D]">
            Explore educational and computer training opportunities
            offered by HSJA HINDWAN SEVA JYOTI ASSOCIATION.
          </p>
        </div>

        <Suspense fallback={<CoursesLoading />}>
          <CoursesList />
        </Suspense>
      </div>
    </main>
  );
}
export default function CoursesPage(){return <><CoursesPageOriginal/><Suspense fallback={null}><ManagedSections page="courses"/></Suspense></>}

export const metadata=staticPageMetadata("/courses");

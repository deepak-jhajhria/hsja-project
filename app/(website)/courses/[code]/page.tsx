import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  ArrowLeft,
  Clock,
  IndianRupee,
  BookOpen,
  GraduationCap,
  CheckCircle2,
  ClipboardCheck,
  Target,
} from "lucide-react";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ code: string }>;
};

async function getCourse(code: string) {
  return prisma.course.findFirst({
    where: {
      code,
      status: "ACTIVE",
    },
    include: {
      category: true,
    },
  });
}

// Convert multiline text into clean list items
function getTextItems(value: string | null | undefined): string[] {
  if (!value) {
    return [];
  }

  return value
    .split(/\r?\n/)
    .map((item) =>
      item
        .trim()
        .replace(/^(?:[-*•]|\d+[.)])\s*/, "")
        .trim()
    )
    .filter(Boolean);
}

// Dynamic SEO and Social Sharing Metadata
export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  await connection();
  const { code } = await params;
  const course = await getCourse(code);

  if (!course) {
    return {
      title: "Course Not Found | HSJA",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title =
    course.metaTitle?.trim() ||
    `${course.name} | HSJA Computer Training Centre`;

  const description =
    course.metaDescription?.trim() ||
    course.description ||
    `${course.name} course at HSJA Computer Training Centre. Learn practical computer skills with HSJA.`;

  const ogTitle =
    course.ogTitle?.trim() ||
    course.metaTitle?.trim() ||
    `${course.name} | HSJA Computer Training Centre`;

  const ogDescription =
    course.ogDescription?.trim() ||
    course.metaDescription?.trim() ||
    course.description ||
    `${course.name} course at HSJA Computer Training Centre.`;

  const ogImage = course.ogImageUrl?.trim();

  return {
    title,
    description,

    openGraph: {
      type: "website",
      title: ogTitle,
      description: ogDescription,
      siteName: "HSJA HINDWAN SEVA JYOTI ASSOCIATION",
      ...(ogImage
        ? {
            images: [
              {
                url: ogImage,
                alt: `${course.name} - HSJA`,
              },
            ],
          }
        : {}),
    },

    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      ...(ogImage
        ? {
            images: [ogImage],
          }
        : {}),
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

async function CourseDetailsContent({ params }: Props) {
  await connection();

  const { code } = await params;
  const course = await getCourse(code);

  if (!course) {
    notFound();
  }

  const syllabusModules = course.syllabus
    ?.split(/\n(?=##\s)/)
    .map((module) => module.trim())
    .filter(Boolean);

  const prerequisites = getTextItems(course.prerequisites);
  const learningOutcomes = getTextItems(course.learningOutcomes);

  // Course Structured Data (Schema.org JSON-LD)
  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description:
      course.metaDescription ||
      course.description ||
      `${course.name} course at HSJA Computer Training Centre.`,
    courseCode: course.code,
    courseCategory: course.category.name,
    ...(prerequisites.length > 0
      ? {
          coursePrerequisites: prerequisites.join(". "),
        }
      : {}),
    ...(learningOutcomes.length > 0
      ? {
          teaches: learningOutcomes,
        }
      : {}),
    provider: {
      "@type": "Organization",
      name: "HSJA HINDWAN SEVA JYOTI ASSOCIATION",
    },
    ...(process.env.NEXT_PUBLIC_SITE_URL
      ? {
          url: `${process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/courses/${encodeURIComponent(course.code)}`,
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(courseSchema).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026"),
        }}
      />

      <main className="min-h-screen bg-[#F7F8F5]">
        {/* Course Header */}
        <section className="bg-slate-900 px-4 py-16 text-white">
          <div className="mx-auto max-w-6xl">
            <Link
              href="/courses"
              className="mb-8 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white"
            >
              <ArrowLeft size={16} />
              Back to Courses
            </Link>

            <div className="mb-4 inline-flex rounded-full bg-[#E8F0EC]0/20 px-4 py-2 text-sm text-blue-300">
              {course.category.name}
            </div>

            <h1 className="mb-4 text-3xl font-bold md:text-5xl">
              {course.name}
            </h1>

            <p className="max-w-2xl text-slate-300">
              {course.description ||
                "Learn essential computer skills with practical training at HSJA Computer Training Centre."}
            </p>

            <div className="mt-8 flex flex-wrap gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Clock size={18} />
                {course.durationMonths} Months
              </div>

              <div className="flex items-center gap-2">
                <IndianRupee size={18} />
                ₹{Number(course.fees).toLocaleString("en-IN")}
              </div>

              <div className="flex items-center gap-2">
                <GraduationCap size={18} />
                {course.code}
              </div>
            </div>

            <Link
              href="/admission"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Apply for Admission
              <GraduationCap size={18} />
            </Link>
          </div>
        </section>

        {/* Course Details */}
        <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {/* Prerequisites */}
            {prerequisites.length > 0 && (
              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <ClipboardCheck
                    className="text-blue-600"
                    size={24}
                  />
                  <h2 className="text-2xl font-bold text-[#263238]">
                    Prerequisites
                  </h2>
                </div>

                <p className="mb-4 text-sm leading-6 text-[#65736D]">
                  Students should review the following requirements before
                  enrolling in this course.
                </p>

                <ul className="space-y-3">
                  {prerequisites.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-6 text-[#52645B]"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-1 shrink-0 text-green-600"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Learning Outcomes */}
            {learningOutcomes.length > 0 && (
              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                  <Target className="text-blue-600" size={24} />
                  <h2 className="text-2xl font-bold text-[#263238]">
                    What You Will Learn
                  </h2>
                </div>

                <p className="mb-4 text-sm leading-6 text-[#65736D]">
                  After successfully completing this course, students will be
                  able to:
                </p>

                <ul className="space-y-3">
                  {learningOutcomes.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-sm leading-6 text-[#52645B]"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-1 shrink-0 text-green-600"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Course Syllabus */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <BookOpen className="text-blue-600" size={24} />
                <h2 className="text-2xl font-bold text-[#263238]">
                  Course Syllabus
                </h2>
              </div>

              {syllabusModules && syllabusModules.length > 0 ? (
                <div className="space-y-6">
                  {syllabusModules.map((module, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-[#E4E8E5] p-5"
                    >
                      <div className="mb-3 flex items-center gap-2 font-semibold text-[#263238]">
                        <CheckCircle2
                          size={19}
                          className="shrink-0 text-green-600"
                        />
                        <span>
                          {module.split("\n")[0].replace(/^#+\s*/, "")}
                        </span>
                      </div>

                      <div className="whitespace-pre-line pl-7 text-sm leading-7 text-[#65736D]">
                        {module
                          .split("\n")
                          .slice(1)
                          .join("\n")
                          .replace(/^- /gm, "• ")}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">
                  Course syllabus will be available soon.
                </p>
              )}
            </div>
          </div>

          {/* Course Information */}
          <aside>
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-[#263238]">
                Course Information
              </h2>

              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-slate-500">Course Name</p>
                  <p className="mt-1 font-semibold text-[#263238]">
                    {course.name}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">Course Code</p>
                  <p className="mt-1 font-semibold text-[#263238]">
                    {course.code}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">Category</p>
                  <p className="mt-1 font-semibold text-[#263238]">
                    {course.category.name}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">Duration</p>
                  <p className="mt-1 font-semibold text-[#263238]">
                    {course.durationMonths} Months
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">Course Fees</p>
                  <p className="mt-1 text-2xl font-bold text-blue-700">
                    ₹{Number(course.fees).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <Link
                href="/admission"
                className="mt-7 block w-full rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white hover:bg-blue-700"
              >
                Apply Now
              </Link>
            </div>
          </aside>
        </section>
      </main>
    </>
  );
}

function CourseDetailsLoading() {
  return (
    <main className="min-h-screen bg-[#F7F8F5] px-4 py-16">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-8 w-48 rounded bg-slate-200" />
        <div className="mt-8 h-12 w-2/3 rounded bg-slate-200" />
        <div className="mt-5 h-5 w-1/2 rounded bg-slate-200" />
        <div className="mt-12 h-64 rounded-xl bg-slate-200" />
      </div>
    </main>
  );
}

export default function CourseDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<CourseDetailsLoading />}>
      <CourseDetailsContent params={params} />
    </Suspense>
  );
}

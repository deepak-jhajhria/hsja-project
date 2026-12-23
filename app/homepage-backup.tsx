
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  ArrowRight,
  Newspaper,
  CalendarDays,
  GraduationCap,
} from "lucide-react";

async function LatestNews() {
  await connection();

  const news = await prisma.news.findMany({
    where: {
      isPublished: true,
      isArchived: false,
    },
    orderBy: {
      publishedAt: "desc",
    },
    take: 3,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      featuredImageUrl: true,
      publishedAt: true,
    },
  });

  return (
    <section className="bg-gray-50 px-4 py-16 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 font-semibold text-blue-600">
              NEWS & UPDATES
            </p>
            <h2 className="text-3xl font-bold text-gray-900">
              Latest News
            </h2>
          </div>

          <Link
            href="/news"
            className="inline-flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
          >
            View All News <ArrowRight size={18} />
          </Link>
        </div>

        {news.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center">
            <Newspaper className="mx-auto mb-4 h-12 w-12 text-gray-400" />
            <p className="text-gray-600">No News Available</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md"
              >
                {item.featuredImageUrl ? (
                  <Image
                    src={item.featuredImageUrl}
                    alt={item.title}
                    width={1200}
                    height={675}
                    unoptimized
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-blue-50">
                    <Newspaper className="h-16 w-16 text-blue-200" />
                  </div>
                )}

                <div className="p-6">
                  {item.publishedAt && (
                    <p className="mb-3 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={16} />
                      {item.publishedAt.toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  )}

                  <h3 className="mb-3 text-xl font-bold text-gray-900">
                    {item.title}
                  </h3>

                  {item.excerpt && (
                    <p className="mb-5 line-clamp-3 text-gray-600">
                      {item.excerpt}
                    </p>
                  )}

                  <Link
                    href={`/news/${item.slug}`}
                    className="inline-flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Read More <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <section className="bg-gradient-to-r from-blue-950 to-blue-700 px-4 py-24 text-white md:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold tracking-widest text-blue-200">
            HSJA HINDWAN SEVA JYOTI ASSOCIATION
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            Education, Skills and Better Opportunities for Everyone
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-blue-100">
            Empowering communities through education, computer training
            and skill development.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/courses"
              className="rounded-lg bg-white px-6 py-3 font-semibold text-blue-900 hover:bg-blue-50"
            >
              Explore Courses
            </Link>

            <Link
              href="/about"
              className="rounded-lg border border-white px-6 py-3 font-semibold text-white hover:bg-white/10"
            >
              About HSJA
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2">
          <div>
            <GraduationCap className="mb-4 h-12 w-12 text-blue-600" />
            <h2 className="mb-3 text-2xl font-bold text-gray-900">
              Computer Training Centre
            </h2>
            <p className="leading-7 text-gray-600">
              Learn practical computer skills and develop knowledge
              for education and career opportunities.
            </p>
            <Link
              href="/courses"
              className="mt-5 inline-flex items-center gap-2 font-semibold text-blue-600"
            >
              Explore Courses <ArrowRight size={18} />
            </Link>
          </div>

          <div>
            <h2 className="mb-3 text-2xl font-bold text-gray-900">
              Our Mission
            </h2>
            <p className="leading-7 text-gray-600">
              HSJA aims to support education, skill development and
              community welfare through its organisational initiatives.
            </p>
            <Link
              href="/about"
              className="mt-5 inline-flex items-center gap-2 font-semibold text-blue-600"
            >
              Know More <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="p-10 text-center text-gray-500">
            Loading Latest News...
          </div>
        }
      >
        <LatestNews />
      </Suspense>
    </main>
  );
}

import {staticPageMetadata} from "@/lib/brand-metadata";
import { ManagedSections } from "@/components/website/managed-sections";

import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { CalendarDays, Newspaper, ArrowRight } from "lucide-react";

async function NewsList() {
  await connection();

  const news = await prisma.news.findMany({
    where: {
      isPublished: true,
      isArchived: false,
    },
    orderBy: {
      publishedAt: "desc",
    },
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
    <main className="min-h-screen bg-gray-50 px-4 py-16 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <Newspaper className="mx-auto mb-4 h-14 w-14 text-primary" />

          <p className="font-semibold tracking-widest text-primary">
            HSJA UPDATES
          </p>

          <h1 className="mt-3 text-4xl font-bold text-gray-900">
            News & Announcements
          </h1>

          <p className="mt-4 text-gray-600">
            Latest updates and announcements from HSJA.
          </p>
        </div>

        {news.length === 0 ? (
          <div className="rounded-xl border bg-white p-12 text-center">
            <Newspaper className="mx-auto mb-4 h-12 w-12 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-800">
              No News Available
            </h2>
            <p className="mt-2 text-gray-500">
              Please check again later for updates.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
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
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center bg-secondary">
                    <Newspaper className="h-16 w-16 text-primary/30" />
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

                  <h2 className="mb-3 text-xl font-bold text-gray-900">
                    {item.title}
                  </h2>

                  {item.excerpt && (
                    <p className="mb-5 line-clamp-3 leading-7 text-gray-600">
                      {item.excerpt}
                    </p>
                  )}

                  <Link
                    href={`/news/${item.slug}`}
                    className="inline-flex items-center gap-2 font-semibold text-primary hover:text-primary"
                  >
                    Read More <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function NewsPageOriginal() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-gray-500">
          Loading News...
        </div>
      }
    >
      <NewsList />
    </Suspense>
  );
}

export default function NewsPage(){return <><NewsPageOriginal/><Suspense fallback={null}><ManagedSections page="news"/></Suspense></>}

export const metadata=staticPageMetadata("/news");

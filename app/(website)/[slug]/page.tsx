
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  await connection();

  const { slug } = await params;

  const page = await prisma.websitePage.findFirst({
    where: {
      slug,
      isPublished: true,
      isArchived: false,
    },
    select: {
      title: true,
      metaTitle: true,
      metaDescription: true,
    },
  });

  if (!page) {
    return {
      title: "Page Not Found | HSJA",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: page.metaTitle || `${page.title} | HSJA`,
    description: page.metaDescription || page.title,
  };
}

async function PublishedPage({ params }: PageProps) {
  await connection();

  const { slug } = await params;

  const page = await prisma.websitePage.findFirst({
    where: {
      slug,
      isPublished: true,
      isArchived: false,
    },
  });

  if (!page) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="mb-8 text-3xl font-bold text-gray-900 md:text-4xl">
          {page.title}
        </h1>

        <article className="whitespace-pre-wrap text-base leading-8 text-gray-700">
          {page.content}
        </article>
      </section>
    </main>
  );
}

export default function DynamicWebsitePage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-gray-500">
          Loading page...
        </div>
      }
    >
      <PublishedPage params={params} />
    </Suspense>
  );
}

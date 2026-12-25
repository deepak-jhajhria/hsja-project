import {SeoBreadcrumb} from "@/components/website/seo-breadcrumb";
import {publicPageMetadata} from "@/lib/brand-metadata";
import {publicSegment} from "@/lib/brand-seo";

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

  if (!page || !publicSegment(slug)) {
    return {
      title: "Page Not Found | HSJA",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return publicPageMetadata(`/${publicSegment(slug)}`,page.metaTitle || page.title,page.metaDescription || page.title);
}

async function PublishedPage({ params }: PageProps) {
  await connection();

  const { slug } = await params;
  if(!publicSegment(slug))notFound();

  const page = await prisma.websitePage.findFirst({
    where: {
      slug,
      isPublished: true,
      isArchived: false,
    },
  });

  if (!page) {
    const policies:Record<string,string>={"privacy-policy":"Privacy Policy","terms-and-conditions":"Terms & Conditions","disclaimer":"Disclaimer","refund-policy":"Refund Policy"};
    if(policies[slug])return <section className="hsja-container hsja-section"><h1 className="hsja-heading">{policies[slug]}</h1><p className="mt-4">Approved policy content is not yet published. Please contact HSJA for clarification. The enquiry form collects the details you submit for responding to your enquiry; do not include sensitive documents or payment credentials.</p></section>;
    notFound();
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="hsja-container hsja-section">
        <SeoBreadcrumb current={{label:page.title,path:`/${publicSegment(slug)}`}}/>
        <h1 className="hsja-heading mb-8">
          {page.title}
        </h1>

        <article className="hsja-card whitespace-pre-wrap break-words p-5 text-base leading-8 text-foreground sm:p-8">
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

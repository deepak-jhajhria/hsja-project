import {SeoBreadcrumb} from "@/components/website/seo-breadcrumb";
import {publicSegment,brandIcon,brandName} from "@/lib/brand-seo";

import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
    CalendarDays,
    ArrowLeft,
    Newspaper,
} from "lucide-react";
import type { Metadata } from "next";

type Props = {
    params: Promise<{ slug: string }>;
};

async function getNews(slug: string) {
    return prisma.news.findFirst({
        where: {
            slug,
            isPublished: true,
            isArchived: false,
        },
    });
}

export async function generateMetadata({
    params,
}: Props): Promise<Metadata> {
    const { slug } = await params;

    await connection();

    const news = await getNews(slug);

    if (!news || !publicSegment(slug)) {
        return {
            title: "News Not Found | HSJA",
            robots:{index:false,follow:false},
        };
    }

    return {
        title: news.metaTitle || news.title,
        alternates:{canonical:`/news/${publicSegment(slug)}`},
        description:
            news.metaDescription ||
            news.excerpt ||
            "Latest news and announcements from HSJA.",
        openGraph: {
            type:"article",siteName:brandName,url:`/news/${publicSegment(slug)}`,
            title: news.metaTitle || news.title,
            description:
                news.metaDescription ||
                news.excerpt ||
                "Latest news and announcements from HSJA.",
            images: news.featuredImageUrl
                ? [news.featuredImageUrl]
                : [brandIcon],
        },
    };
}

async function NewsDetail({ params }: Props) {
    // params ab Suspense boundary ke andar resolve honge
    const { slug } = await params;

    await connection();

    const news = await getNews(slug);

    if (!news || !publicSegment(slug)) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-12 md:px-8">
            <article className="mx-auto max-w-4xl rounded-xl border bg-white p-6 shadow-sm md:p-10">
                <SeoBreadcrumb parent={{label:"News",path:"/news"}} current={{label:news.title,path:`/news/${publicSegment(slug)}`}}/>
                <Link
                    href="/news"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to News
                </Link>

                {news.featuredImageUrl ? (
                    <Image
                        src={news.featuredImageUrl}
                        alt={news.title}
                        width={1200}
                        height={675}
                        unoptimized
                        className="mb-8 max-h-[450px] w-full rounded-xl object-cover"
                    />
                ) : (
                    <div className="mb-8 flex h-64 items-center justify-center rounded-xl bg-secondary">
                        <Newspaper className="h-20 w-20 text-primary/30" />
                    </div>
                )}

                {news.publishedAt && (
                    <div className="mb-5 flex items-center gap-2 text-sm text-gray-500">
                        <CalendarDays className="h-4 w-4" />
                        {news.publishedAt.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        })}
                    </div>
                )}

                <h1 className="mb-6 text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
                    {news.title}
                </h1>

                {news.excerpt && (
                    <p className="mb-8 border-l-4 border-accent bg-secondary p-4 text-lg leading-7 text-gray-700">
                        {news.excerpt}
                    </p>
                )}

                <div className="whitespace-pre-wrap text-base leading-8 text-gray-700">
                    {news.content}
                </div>

                <div className="mt-10 border-t pt-6">
                    <p className="text-sm font-medium text-gray-700">
                        HSJA HINDWAN SEVA JYOTI ASSOCIATION
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                        Official News & Announcements
                    </p>
                </div>
            </article>
        </main>
    );
}

export default function NewsDetailPage({ params }: Props) {
    return (
        <Suspense
            fallback={
                <div className="p-10 text-center text-gray-500">
                    Loading News Article...
                </div>
            }
        >
            <NewsDetail params={params} />
        </Suspense>
    );
}

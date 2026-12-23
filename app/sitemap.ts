
import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news, pages] = await Promise.all([
    prisma.news.findMany({
      where: {
        isPublished: true,
        isArchived: false,
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    }),

    prisma.websitePage.findMany({
      where: {
        isPublished: true,
        isArchived: false,
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${siteUrl}/our-work`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/computer-training`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/transparency`, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${siteUrl}/courses`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/news`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/gallery`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/contact`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/admission`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const newsRoutes: MetadataRoute.Sitemap = news.map((item) => ({
    url: `${siteUrl}/news/${item.slug}`,
    lastModified: item.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const cmsRoutes: MetadataRoute.Sitemap = pages.map((page) => ({
    url: `${siteUrl}/${page.slug}`,
    lastModified: page.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...newsRoutes, ...cmsRoutes];
}


import type { MetadataRoute } from "next";
import {hindiPages} from "@/lib/hindi-pages";
import { prisma } from "@/lib/prisma";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!process.env.NEXT_PUBLIC_SITE_URL) return [];
  const [news, pages, courses] = await Promise.all([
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
    prisma.course.findMany({where:{status:"ACTIVE"},select:{code:true,updatedAt:true}}),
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

  const extraRoutes = ["hi","mission","initiatives","education","career","join","faq","events","volunteer","collaboration","donate","objectives"].map(slug=>({url:`${siteUrl}/${slug}`}));
  return Array.from(new Map([...staticRoutes, ...extraRoutes, ...Object.keys(hindiPages).map(slug=>({url:`${siteUrl}/hi/${slug}`})), ...newsRoutes, ...cmsRoutes, ...courses.map(c=>({url:`${siteUrl}/courses/${encodeURIComponent(c.code)}`,lastModified:c.updatedAt}))].map(item=>[item.url,item])).values());
}

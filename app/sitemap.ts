import {publicSegment} from "@/lib/brand-seo";

import type { MetadataRoute } from "next";
import {hindiPages} from "@/lib/hindi-pages";
import { prisma } from "@/lib/prisma";
import { getPublicOrganizationId } from "@/lib/public-organization";

import { httpsOrigin, indexingEnabled } from "@/lib/deployment-policy";
import { reservedSlugs } from "@/lib/reserved-slugs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingEnabled(process.env)) return [];
  const siteUrl = httpsOrigin(process.env.NEXT_PUBLIC_SITE_URL)!;
  const organizationId = await getPublicOrganizationId();
  const [news, pages, courses, jobs] = await Promise.all([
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
    organizationId?prisma.workspaceRecord.findMany({where:{organizationId,kind:"JOB",status:"PUBLISHED",branchId:null,batchId:null},select:{id:true,updatedAt:true}}):Promise.resolve([]),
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
    { url: `${siteUrl}/career`, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/career/apply`, changeFrequency: "weekly", priority: 0.9 },
  ];

  const newsRoutes: MetadataRoute.Sitemap = news.filter(item => /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(item.slug)).map((item) => ({
    url: `${siteUrl}/news/${item.slug}`,
    lastModified: item.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const cmsRoutes: MetadataRoute.Sitemap = pages.filter(page => /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(page.slug) && !reservedSlugs.has(page.slug.toLowerCase())).map((page) => ({
    url: `${siteUrl}/${page.slug}`,
    lastModified: page.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const jobRoutes: MetadataRoute.Sitemap = jobs.map(job=>({url:`${siteUrl}/career/opportunities/${job.id}`,lastModified:job.updatedAt,changeFrequency:"weekly",priority:0.9}));
  const extraRoutes = ["hi","mission","initiatives","education","join","faq","events","volunteer","collaboration","donate","objectives"].map(slug=>({url:`${siteUrl}/${slug}`}));
  return Array.from(new Map([...staticRoutes, ...extraRoutes, ...jobRoutes, ...Object.keys(hindiPages).map(slug=>({url:`${siteUrl}/hi/${slug}`})), ...newsRoutes, ...cmsRoutes, ...courses.flatMap(c=>{const segment=publicSegment(c.code);return segment?[{url:`${siteUrl}/courses/${segment}`,lastModified:c.updatedAt}]:[]})].map(item=>[item.url,item])).values());
}

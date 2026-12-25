import type { MetadataRoute } from "next";
import { httpsOrigin, indexingEnabled, privateRouteRoots } from "@/lib/deployment-policy";

export default function robots(): MetadataRoute.Robots {
  if (!indexingEnabled(process.env)) return { rules: { userAgent: "*", disallow: "/" } };
  const siteUrl = httpsOrigin(process.env.NEXT_PUBLIC_SITE_URL)!;
  return {
    rules: { userAgent: "*", allow: "/", disallow: privateRouteRoots.map(root => `/${root}`) },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

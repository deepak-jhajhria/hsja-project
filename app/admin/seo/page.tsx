import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {editorialKeys,editorialPath,readEditorial} from "@/lib/editorial-policy";
import {editorialBaseline} from "@/lib/editorial-server";
import {brandOrigin,brandName,legalBrandName,brandHomeTitle,googleVerification,seoWarnings,staticSeo} from "@/lib/brand-seo";
import {httpsOrigin,indexingEnabled} from "@/lib/deployment-policy";

async function Content(){
  await connection();
  const permission=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");
  const [org,publicId]=await Promise.all([
    prisma.organization.findUniqueOrThrow({where:{id:permission.organizationId},select:{websiteEditorial:true,hindiContent:true}}),
    getPublicOrganizationId(),
  ]);
  const isPublic=publicId===permission.organizationId;
  const configured=httpsOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  const indexing=indexingEnabled(process.env);
  const verification=Boolean(googleVerification(process.env.HSJA_GOOGLE_SITE_VERIFICATION));
  const store=readEditorial(org.websiteEditorial);
  const pages=editorialKeys.flatMap(key=>{
    const copy=store[key]?.published??editorialBaseline(key,org.hindiContent);
    const path=editorialPath(key);
    if(!copy||!path)return [];
    const title=key==="home"?brandHomeTitle(copy.seoTitle):`${copy.seoTitle} | HSJA`;
    return [{key,path,title,description:copy.seoDescription,draft:Boolean(store[key]?.draft),published:Boolean(store[key]?.published)}];
  });
  const rows=pages.map(p=>({...p,warnings:[...seoWarnings(p.title,p.description),...(pages.filter(q=>q.title.toLowerCase()===p.title.toLowerCase()).length>1?["Duplicate title"]:[])]}));
  const homepage=pages.find(p=>p.key==="home");
  return <section className="min-w-0 space-y-5">
    <div><p className="text-sm text-muted-foreground">Website CMS / Search optimisation</p><h1 className="hsja-heading">SEO Management Centre</h1><p className="mt-2 text-sm">Manage search appearance via the Editorial Centre. This is a configuration and content review, not a Google ranking or indexing report.</p></div>
    {!isPublic&&<p role="status" className="hsja-card p-4">This organisation is not selected as the public website. Its editorial settings will not affect the public pages.</p>}
    <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[{name:"Preferred site name",value:brandName},{name:"Editorial page variants",value:String(pages.length)},{name:"Public indexing",value:indexing?"Enabled":"Disabled"},{name:"Google HTML tag",value:verification?"Configured (not verified)":"Not configured"}].map(item=><article key={item.name} className="hsja-card min-w-0 p-4"><p className="text-sm text-muted-foreground">{item.name}</p><p className="mt-2 break-words text-xl font-bold">{item.value}</p></article>)}
    </div>
    <article className="hsja-card min-w-0 space-y-3 p-4 sm:p-6"><h2 className="text-lg font-bold">Official identity & launch configuration</h2><p className="font-semibold break-words">{legalBrandName}</p><p className="break-all">Preferred origin: <strong>{brandOrigin}</strong></p><p className="break-all">Configured HTTPS origin: {configured??"Not configured (local or invalid)"}</p><p>{configured===brandOrigin?"Official origin configured.":"Use the official HTTPS origin only for the approved production deployment."}</p><p>WebSite and Organization structured data is emitted on the English homepage when official-origin indexing is enabled. The existing HSJA site mark is used as the logo image.</p><p>DNS ownership, indexing and ranking must be checked independently in Search Console. Never enable staging indexing.</p><div className="flex flex-wrap gap-2"><Link href="/robots.txt" prefetch={false} className="hsja-button hsja-button-outline">Inspect robots.txt</Link><Link href="/sitemap.xml" prefetch={false} className="hsja-button hsja-button-outline">Inspect sitemap</Link><a className="hsja-button hsja-button-outline" href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Search Console</a><a className="hsja-button hsja-button-outline" href="https://validator.schema.org/" target="_blank" rel="noopener noreferrer">Schema validator</a></div></article>
    {homepage&&<article className="hsja-card min-w-0 space-y-2 p-4 sm:p-6"><h2 className="font-bold">Homepage search preview</h2><p className="text-xs text-muted-foreground">Illustrative only — Google may rewrite titles and snippets.</p><p className="break-all text-sm">{brandOrigin}/</p><p className="break-words text-lg font-semibold text-blue-700">{homepage.title}</p><p className="break-words text-sm">{homepage.description}</p><Link href="/admin/editorial?page=home" className="hsja-button hsja-button-primary">Edit homepage SEO</Link></article>}
    <article className="hsja-card min-w-0 space-y-4 p-4 sm:p-6"><h2 className="text-lg font-bold">Editorial page audit</h2><p className="text-sm">The preview uses published overrides or defaults, never unpublished drafts. Length suggestions are editorial heuristics, not ranking rules.</p><div className="grid min-w-0 gap-3 xl:grid-cols-2">{rows.map(row=><article key={row.key} className="min-w-0 space-y-2 rounded-xl border border-border p-3"><div className="flex flex-wrap items-center justify-between gap-2"><strong className="break-all">{row.path}</strong><span className="text-xs text-muted-foreground">{row.published?"Published override":"Default source"}{row.draft?" · Private draft":""}</span></div><p className="break-words font-semibold text-blue-700">{row.title}</p><p className="break-words text-sm">{row.description}</p><p className="text-xs">{row.warnings.length?row.warnings.join(" · "):"No basic length or duplicate-title warning"}</p><div className="flex flex-wrap gap-2"><Link className="hsja-button hsja-button-outline" href={`/admin/editorial?page=${encodeURIComponent(row.key)}`}>Edit SEO</Link><Link className="hsja-button hsja-button-outline" href={row.path} prefetch={false}>View public page</Link></div></article>)}</div></article>
    <article className="hsja-card space-y-3 p-4 sm:p-6"><h2 className="font-bold">Additional fixed page metadata</h2>{Object.entries(staticSeo).map(([path,copy])=><div key={path} className="border-b pb-3"><Link href={path} className="font-semibold underline">{path}</Link><p className="break-words">{copy.title} | HSJA</p><p className="text-sm">{copy.description}</p></div>)}<p className="text-sm">These five metadata entries are code-managed in this release. Custom pages, news and courses retain their existing CMS metadata fields.</p><div className="flex flex-wrap gap-2"><Link href="/admin/pages" className="hsja-button hsja-button-outline">Custom pages</Link><Link href="/admin/news" className="hsja-button hsja-button-outline">News</Link>{(permission.roles.includes("SUPER_ADMIN")||permission.grants.includes("EDUCATION"))&&<Link href="/admin/courses" className="hsja-button hsja-button-outline">Courses</Link>}</div></article>
  </section>;
}
export default function Page(){return <Suspense fallback={<p>Loading SEO centre…</p>}><Content/></Suspense>;}

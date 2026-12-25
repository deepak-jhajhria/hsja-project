import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {editorialKeys,editorialPath,isEditorialKey,readEditorial,type EditorialCopy} from "@/lib/editorial-policy";
import {editorialBaseline} from "@/lib/editorial-server";
import {ActionForm} from "@/components/portal/action-form";

const endpoint="/api/admin/editorial";
function Preview({copy,label,lang}:{copy:EditorialCopy;label:string;lang:string}){
 return <article className="hsja-card overflow-hidden"><h2 className="border-b p-3 font-bold">{label}</h2><div lang={lang} className="bg-primary p-5 text-white"><h3 className="text-2xl font-bold break-words">{copy.title}</h3><p className="mt-3 whitespace-pre-wrap break-words leading-7">{copy.body}</p></div><div className="space-y-1 p-4 break-words"><p className="text-xs text-muted-foreground">Search / social preview (approximate)</p><p className="font-semibold text-primary">{copy.seoTitle}</p><p className="text-sm">{copy.seoDescription}</p></div></article>;
}
async function Content({searchParams}:{searchParams:Promise<{page?:string}>}){
 await connection();const p=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");
 const query=await searchParams,key=typeof query.page==="string"&&isEditorialKey(query.page)?query.page:"home";
 const [org,publicId,legacyHero]=await Promise.all([
  prisma.organization.findUniqueOrThrow({where:{id:p.organizationId},select:{websiteEditorial:true,hindiContent:true}}),getPublicOrganizationId(),
  key==="home"?prisma.workspaceRecord.findFirst({where:{organizationId:p.organizationId,kind:"WEBSITE_SECTION",status:"PUBLISHED",targetPage:"home-hero",branchId:null,batchId:null},orderBy:[{updatedAt:"desc"},{id:"asc"}],select:{title:true,body:true}}):null,
 ]);
 const entries=readEditorial(org.websiteEditorial),entry=entries[key],revision=entry?.revision??0;
 const baseline=editorialBaseline(key,org.hindiContent)!;
 const current=entry?.published??(legacyHero?{...baseline,...legacyHero}:baseline),edit=entry?.draft??current;
 const lang=key.startsWith("hi-")?"hi":"en",path=editorialPath(key)!;
 return <section className="space-y-5">
  <h1 className="hsja-heading">Website editorial centre</h1>
  <p>Edit the heading, introduction and search/social text for {editorialKeys.length} public page variants. Save a private draft, review the preview, then explicitly publish. Existing page sections, forms, approved disclosures and navigation remain separate.</p>
  {publicId!==p.organizationId&&<p className="hsja-card p-4 font-semibold">This organisation is not the configured public website. Publishing here will not change the current public site.</p>}
  <nav className="flex flex-wrap gap-2" aria-label="Website administration"><Link className="hsja-button hsja-button-outline" href="/admin/homepage-layout">Homepage layout</Link><Link className="hsja-button hsja-button-outline" href="/admin/website-settings">Header and footer</Link><Link className="hsja-button hsja-button-outline" href="/admin/media">Media</Link><Link className="hsja-button hsja-button-outline" href="/admin/workspace">Page sections and events</Link><Link className="hsja-button hsja-button-outline" href="/admin/pages">Custom pages</Link><Link className="hsja-button hsja-button-outline" href="/admin/news">News</Link></nav>
  <form method="get" className="hsja-card hsja-form p-4"><label>Page and language<select name="page" defaultValue={key}>{editorialKeys.map(k=><option key={k} value={k}>{editorialPath(k)}{entries[k]?.draft?" · Draft":""}{entries[k]?.published?" · Published override":""}</option>)}</select></label><button className="hsja-button hsja-button-outline">Open editor</button></form>
  <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-bold">{path} · Revision {revision}</h2><Link prefetch={false} href={path} className="underline text-primary">Open public page</Link></div>
  <p className="text-sm">Publication overrides the older Hindi intro editor or English homepage hero text for this page only. Restoring removes the override and exposes the previous source. No automatic translation. Do not publish private identifiers, unverified impact, fee, tax, grant or legal claims.</p>
  <div className="grid min-w-0 gap-4 xl:grid-cols-2"><Preview copy={current} label="Currently public intro" lang={lang}/>{entry?.draft?<Preview copy={entry.draft} label="Saved private draft preview" lang={lang}/>:<article className="hsja-card p-5"><h2 className="font-bold">No saved draft</h2><p className="mt-2">The public copy stays unchanged until a draft is published.</p></article>}</div>
  <ActionForm key={`${key}:${revision}:save`} endpoint={endpoint} label="Save private draft"><input type="hidden" name="key" value={key}/><input type="hidden" name="revision" value={revision}/><input type="hidden" name="action" value="save"/>
   <label>Heading (150 characters)<input name="title" defaultValue={edit.title} maxLength={150} minLength={2} required/></label>
   <label>Introduction (2,000 characters)<textarea name="body" rows={5} defaultValue={edit.body} maxLength={2000} minLength={5} required/></label>
   <label>SEO / social title (100 characters)<input name="seoTitle" defaultValue={edit.seoTitle} maxLength={100} minLength={2} required/></label>
   <label>SEO / social description (320 characters)<textarea name="seoDescription" defaultValue={edit.seoDescription} rows={3} maxLength={320} minLength={5} required/></label>
  </ActionForm>
  <div className="grid gap-4 lg:grid-cols-3">{(["publish","discard","restore"] as const).filter(action=>action==="restore"?entry?.published:entry?.draft).map(action=><ActionForm key={`${key}:${revision}:${action}`} endpoint={endpoint} label={action==="publish"?"Publish saved draft":action==="discard"?"Discard draft":"Restore previous source"}><input type="hidden" name="key" value={key}/><input type="hidden" name="revision" value={revision}/><input type="hidden" name="action" value={action}/><label><input type="checkbox" name="confirm" value="yes" required/> {action==="publish"?"I reviewed the saved draft and approve public publication.":action==="discard"?"Discard the saved draft only.":"Remove the published override. Keep any private draft."}</label></ActionForm>)}</div>
 </section>;
}
export default function Page({searchParams}:{searchParams:Promise<{page?:string}>}){return <Suspense fallback={<p>Loading editorial centre…</p>}><Content searchParams={searchParams}/></Suspense>;}

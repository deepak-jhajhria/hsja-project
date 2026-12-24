import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {ActionForm} from "@/components/portal/action-form";
async function Content(){await connection();const {organizationId}=await requireOrganizationRole(["SUPER_ADMIN"]);const [org,images]=await Promise.all([prisma.organization.findUniqueOrThrow({where:{id:organizationId},select:{websiteLogoId:true}}),prisma.mediaAsset.findMany({where:{organizationId,status:"PUBLISHED"},select:{id:true,fileName:true,altText:true},orderBy:{createdAt:"desc"},take:500})]);return <section className="space-y-4"><h1 className="hsja-heading">Website branding</h1><p>Select the approved organisation logo from the published media library. If the asset is archived, the website returns to the built-in HSJA symbol. The colour palette and typography are intentionally unchanged.</p><Link href="/admin/media" className="hsja-button hsja-button-outline">Open media library</Link><ActionForm endpoint="/api/admin/branding" label="Save logo"><label>Public logo<select name="logoId" defaultValue={images.some(x=>x.id===org.websiteLogoId)?org.websiteLogoId||"":""}><option value="">Default HSJA symbol</option>{images.map(x=><option key={x.id} value={x.id}>{x.fileName} · {x.altText}</option>)}</select></label></ActionForm></section>}
export default function Page(){return <Suspense fallback={<p>Loading branding…</p>}><Content/></Suspense>}

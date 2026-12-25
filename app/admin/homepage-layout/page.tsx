import {HomepageOrderEditor} from "@/components/admin/homepage-order-editor";
import {Suspense} from "react";
import Link from "next/link";
import {connection} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {ActionForm} from "@/components/portal/action-form";
import {homeBlocks,readHomeLayout} from "@/lib/homepage-layout";
async function Content(){await connection();const p=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");const org=await prisma.organization.findUniqueOrThrow({where:{id:p.organizationId},select:{homepageLayout:true}});const order=readHomeLayout(org.homepageLayout);return <section className="space-y-5"><h1 className="hsja-heading">Homepage section order & visibility</h1><p>Use the controls to reorder or hide sections. Hero, contact, header and footer remain available. Existing content is not deleted. Save changes to publish immediately.</p><HomepageOrderEditor key={order.join(",")} initial={order}/><section className="hsja-card p-4"><h2 className="font-bold">Available section keys</h2><p className="break-words mt-2">{homeBlocks.join(" · ")}</p><div className="mt-3 flex flex-wrap gap-3"><Link href="/admin/workspace" className="underline">Edit section content in workspace</Link><Link href="/admin/editorial?page=home" className="underline">Draft and publish homepage hero text</Link></div></section><ActionForm endpoint="/api/admin/homepage-layout" label="Restore all default sections"><input type="hidden" name="action" value="reset"/></ActionForm><Link href="/" className="hsja-button hsja-button-outline">View homepage</Link></section>}
export default function Page(){return <Suspense fallback={<p>Loading layout…</p>}><Content/></Suspense>}

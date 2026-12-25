import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {ActionForm} from "@/components/portal/action-form";
import {automationGate,emailGate,previewAutomation} from "@/lib/automation-server";
import {readAutomation} from "@/lib/automation-policy";
async function Content(){
 await connection();
 const {organizationId,user}=await requireOrganizationRole(["SUPER_ADMIN"]);
 const [org,runs,deliveries,preview]=await Promise.all([
 prisma.organization.findUniqueOrThrow({where:{id:organizationId},select:{automationSettings:true}}),
 prisma.automationRun.findMany({where:{organizationId},orderBy:{createdAt:"desc"},take:30}),
 prisma.automationDelivery.findMany({where:{organizationId},orderBy:{createdAt:"desc"},take:100,include:{user:{select:{name:true}}}}),
 previewAutomation(organizationId).catch(()=>null)
 ]);
 const settings=readAutomation(org.automationSettings),enabled=automationGate(organizationId);
 const scheduler=enabled&&process.env.HSJA_SCHEDULER_ENABLED==="true"&&process.env.HSJA_SCHEDULER_ORGANIZATION_ID===organizationId&&(process.env.HSJA_SCHEDULER_SECRET?.length??0)>=32&&(process.env.HSJA_SCHEDULER_SECRET?.length??0)<=512;
 return <section className="space-y-5">
 <h1 className="hsja-heading">Automation centre</h1>
 <p>Super Admin only. Rules are disabled by default. Manual execution and an external authenticated scheduler share the same daily reservation. No payment, refund or journal is created by this module.</p>
 <div className="grid gap-3 sm:grid-cols-3">
 <article className="hsja-card p-4"><h2 className="font-bold">Execution</h2><p>{enabled?"Enabled":"Disabled"}</p></article>
 <article className="hsja-card p-4"><h2 className="font-bold">Resend automation</h2><p>{emailGate()?"Configured":"Disabled"}</p></article>
 <article className="hsja-card p-4"><h2 className="font-bold">Scheduler endpoint</h2><p>{scheduler?"Configured (external schedule required)":"Disabled"}</p></article>
 </div>
 <article className="hsja-card p-4 space-y-2"><h2 className="font-bold">Channel controls</h2><p>In-app notices use the existing student portal. Compliance email goes only to the active configured Super Admin account. SMS and WhatsApp are not connected; no outbound requests are made for those channels.</p><p><Link href="/admin/communications" className="underline">Manual email and compliance template</Link> · <Link href="/admin/reminders" className="underline">Scheduled individual student reminders</Link></p></article>
 <ActionForm endpoint="/api/admin/automation" label="Save automation rules">
 <input type="hidden" name="action" value="configure"/>
 <label>Weekly in-app fee balance reminder<select name="fee" defaultValue={settings.fee?"on":"off"}><option value="off">Off</option><option value="on">On</option></select></label>
 <label>Weekly compliance email to my registered account<select name="compliance" defaultValue={settings.compliance?"on":"off"}><option value="off">Off</option><option value="on">On</option></select></label>
 <label><input type="checkbox" name="confirm" value="yes" required/> I understand saving assigns my account as automation owner. Sending also requires environment flags and execution.</label>
 </ActionForm>
 <article className="hsja-card p-4 space-y-2"><h2 className="font-bold">Read-only rule preview (IST)</h2>
 {preview?<><p>Date {preview.period.day} · Week starting {preview.period.week}</p><p>Active owner: {preview.ownerActive?"Yes":"No"} · Current account owns rules: {settings.ownerId===user.id?"Yes":"No"}</p><p>Eligible not yet notified this week: {preview.eligibleCount} · Next run cap: {preview.willNotify}</p><p>Verified records expired: {preview.summary.expired} · Expiring within 30 days: {preview.summary.due}</p><p>Compliance email eligible: {preview.complianceReady?"Yes":"No"}</p></>:<p>Preview unavailable. Check database and the 500-admission capacity limit.</p>}
 <p className="text-sm">Preview does not send messages. Fee balance is not a due-date or overdue determination. Only active confirmed admissions in running batches are considered; opted-out students are excluded. Maximum 100 recipients per day and one notice per student per IST week.</p>
 </article>
 {enabled&&preview?.ownerActive&&settings.ownerId===user.id&&(settings.fee||settings.compliance)&&<ActionForm endpoint="/api/admin/automation" label="Execute enabled rules now"><input type="hidden" name="action" value="run"/><label><input type="checkbox" name="confirm" value="yes" required/> Send eligible notices and, if enabled, a compliance email. One run per IST day.</label></ActionForm>}
 <h2 className="text-xl font-bold">Recent execution history</h2>
 <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th scope="col">IST day</th><th scope="col">Trigger</th><th scope="col">Status</th><th scope="col">In-app</th><th scope="col">Email</th></tr></thead><tbody>{runs.map(r=><tr key={r.id} className="border-b"><td className="py-2">{r.day}</td><td>{r.trigger}</td><td>{r.status}</td><td>{r.feeCount}/{r.eligibleCount}</td><td>{r.complianceStatus}</td></tr>)}</tbody></table></div>
 {!runs.length&&<p>No automation runs yet.</p>}
 <h2 className="text-xl font-bold">Recent delivery history</h2>
 <p className="text-sm">ACCEPTED means provider acceptance, not inbox delivery. UNKNOWN or RESERVED requires checking the provider dashboard; never automatically retry a reserved email.</p>
 {deliveries.map(d=><article key={d.id} className="hsja-card p-3"><p className="font-bold">{d.kind} · {d.status}</p><p>{d.user.name} · Week {d.period}</p>{d.providerId&&<p className="break-all">Provider ID: {d.providerId}</p>}</article>)}
 {!deliveries.length&&<p>No automation deliveries yet.</p>}
 </section>;
}
export default function Page(){return <Suspense fallback={<p>Loading automation centre…</p>}><Content/></Suspense>}

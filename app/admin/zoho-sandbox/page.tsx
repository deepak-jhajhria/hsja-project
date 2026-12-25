import { Suspense } from "react";
import { connection } from "next/server";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { prisma } from "@/lib/prisma";
import { sandboxConfig, webhookConfig } from "@/lib/zoho-sandbox-server";
import { ZohoSandboxCheckout, ZohoCheckStatus } from "@/components/admin/zoho-sandbox-checkout";
async function Content(){
  await connection();const {organizationId}=await requireOrganizationRole(["SUPER_ADMIN"]);
  const config=sandboxConfig(organizationId),hook=webhookConfig();
  const history=await prisma.sandboxCheckout.findMany({where:{organizationId},orderBy:{createdAt:"desc"},take:50,include:{events:{orderBy:{receivedAt:"desc"},take:5}}});
  return <section className="space-y-4"><h1 className="hsja-heading">Zoho Payments · Sandbox laboratory</h1><article className="hsja-card p-4 space-y-2"><strong>TEST ONLY — Live payments are not implemented.</strong><p>No test is linked to an actual admission, student, donor, receipt or financial ledger.</p><p>Browser checkout: {config?"Configured":"Disabled / incomplete"}</p><p>Webhook receiver: {hook?.organizationId===organizationId?"Configured (delivery not confirmed)":"Disabled / incomplete"}</p><p>Organisation ID for private configuration: <code className="break-all">{organizationId}</code></p>{!config&&<p>See docs/HSJA-V10-ZOHO.md for the two additional environment settings. Restart the dev server after editing .env.</p>}</article><ZohoSandboxCheckout enabled={!!config}/><h2 className="text-xl font-bold">Recent sandbox sessions</h2>{history.map(row=><article key={row.id} className="hsja-card p-4 space-y-2"><p className="font-bold">₹100.00 · {row.purpose} · {row.status}</p><p className="break-all">Reference: {row.reference}</p><p>Session: {row.sessionId||"Unconfirmed"} · Provider status: {row.providerStatus||"Not checked"}</p>{row.paymentId&&<p>Test payment ID: {row.paymentId}</p>}<p>Last checked: {row.checkedAt?.toISOString()||"Never"}</p>{row.sessionId&&<ZohoCheckStatus id={row.id} enabled={config?.account===row.accountId}/>}<p>Recent signed webhook events (not proof of payment):</p>{row.events.length?row.events.map(e=><p key={e.eventId} className="text-sm break-all">{e.eventType} · {e.eventId} · {e.receivedAt.toISOString()}</p>):<p className="text-sm">None received.</p>}</article>)}{!history.length&&<p>No browser test sessions yet. Existing command-line diagnostics are not imported.</p>}</section>;
}
export default function Page(){return <Suspense fallback={<p>Loading sandbox laboratory…</p>}><Content/></Suspense>}

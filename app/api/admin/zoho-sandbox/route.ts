import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { sandboxConfig, sandboxRequest } from "@/lib/zoho-sandbox-server";
import { amountMatches, providerId, sandboxPurposes, sessionSnapshot, verifiedPayment } from "@/lib/zoho-sandbox-policy";
const input = z.discriminatedUnion("action", [
  z.object({action:z.literal("create"), id:z.string().uuid(), purpose:z.enum(sandboxPurposes)}),
  z.object({action:z.literal("check"), id:z.string().uuid()}),
]);
const failure = (message:string,status:number) => NextResponse.json({message},{status});
export async function POST(req: Request) {
  const p = await checkApiPermission(["SUPER_ADMIN"]);
  if (!p.authorized) return failure(p.message,p.status);
  const config = sandboxConfig(p.organizationId);
  if (!config) return failure("Sandbox browser testing is disabled or not configured for this organisation.",503);
  const result = input.safeParse(await req.json().catch(()=>null));
  if (!result.success) return failure("Invalid test request.",400);
  const d = result.data;
  try {
    const limit = await consumeRateLimit({key:`zoho-test:${p.organizationId}:${d.action}`,limit:d.action==="create"?10:60,windowMs:3600000});
    if (!limit.allowed) return failure("Test request limit reached.",429);
    if (d.action === "create") {
      const reference = `TEST-${d.id}`;
      // Reserve first. Repeated browser requests must never create another provider session.
      const reserved = await prisma.$transaction(async tx=>{
        const existing = await tx.sandboxCheckout.findUnique({where:{id:d.id}});
        if (existing) return false;
        await tx.sandboxCheckout.create({data:{id:d.id,organizationId:p.organizationId,actorId:p.user.id,accountId:config.account,purpose:d.purpose,reference}});
        return true;
      },{isolationLevel:"Serializable"});
      if (!reserved) return failure("This test request was already reserved. Review the history before starting another test.",409);
      try {
        const s = await sandboxRequest(config,"paymentsessions",undefined,{amount:100,currency:"INR",description:"HSJA sandbox only - simulated payment",reference_number:reference,expires_in:900,configurations:{allowed_payment_methods:["upi"]}});
        if (!providerId(s.payments_session_id) || s.currency !== "INR" || !amountMatches(s.amount) || (s.reference_number!==undefined && s.reference_number!==reference)) throw new Error("MISMATCH");
        await prisma.sandboxCheckout.update({where:{id:d.id},data:{sessionId:s.payments_session_id,status:"CREATED",providerStatus:"created"}});
        return NextResponse.json({id:d.id,sessionId:s.payments_session_id,reference,amount:"100.00",account:config.account,apiKey:config.apiKey});
      } catch {
        await prisma.sandboxCheckout.updateMany({where:{id:d.id,status:"RESERVED"},data:{status:"UNKNOWN"}});
        return failure("Provider session was not confirmed. Inspect Sandbox dashboard before starting another test; no automatic retry.",502);
      }
    }
    const row = await prisma.sandboxCheckout.findFirst({where:{id:d.id,organizationId:p.organizationId,accountId:config.account},include:{refund:true}});
    if (row?.refund) return failure("Refund testing started; check refund status instead.",409);
    if (!row?.sessionId) return failure("No confirmed session for this test.",404);
    const checkedAt = new Date();
    const s = await sandboxRequest(config,"paymentsessions",row.sessionId);
    const snapshot = sessionSnapshot(s,row.sessionId,row.reference);
    if (!snapshot) return failure("Session details did not match the reserved test.",502);
    let verified = false;
    if (snapshot.paymentId) {
      const payment = await sandboxRequest(config,"payments",snapshot.paymentId);
      verified = verifiedPayment(payment,row.sessionId,snapshot.paymentId,row.reference);
    }
    // Never accept a client-side success or a webhook as proof of payment.
    const status = verified ? "VERIFIED" : "UNVERIFIED";
    await prisma.sandboxCheckout.updateMany({where:{id:row.id,refund:null,OR:[{checkedAt:null},{checkedAt:{lt:checkedAt}}]},data:{status,providerStatus:snapshot.status,checkedAt,...(verified?{paymentId:snapshot.paymentId}:{})}});
    return NextResponse.json({status,providerStatus:snapshot.status,verified});
  } catch { return failure("Sandbox request was not confirmed. Check credentials, scopes and provider dashboard. No real payment was posted.",502); }
}

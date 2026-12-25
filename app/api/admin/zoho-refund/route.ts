import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {sandboxConfig,sandboxRequest,sandboxRefundRequest} from "@/lib/zoho-sandbox-server";
import {verifiedPayment} from "@/lib/zoho-sandbox-policy";
import {refundSnapshot,refundEligible} from "@/lib/sandbox-refund-policy";
import {consumeRateLimit} from "@/lib/security/rate-limit";
const failure=(message:string,status:number)=>NextResponse.json({message},{status});
const input=z.object({action:z.enum(["create","read"]),id:z.string().uuid(),confirm:z.literal("yes")});
export async function POST(req:Request){const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return failure(p.message,p.status);const config=sandboxConfig(p.organizationId);if(!config||process.env.HSJA_ZOHO_SANDBOX_REFUNDS_ENABLED!=="true")return failure("Sandbox refunds disabled.",503);const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return failure("Invalid refund request.",400);const d=parsed.data;try{
 const rate=await consumeRateLimit({key:`sandbox-refund:${p.organizationId}:${d.action}`,limit:d.action==="create"?10:60,windowMs:3600000});if(!rate.allowed)return failure("Request limit reached.",429);
 const row=await prisma.sandboxCheckout.findFirst({where:{id:d.id,organizationId:p.organizationId,accountId:config.account},include:{refund:true}});if(!row?.paymentId||!row.sessionId)return failure("No verified sandbox payment.",404);
 if(d.action==="read"){
  if(!row.refund?.refundId)return failure("No confirmed refund ID; inspect the sandbox dashboard. Do not repeat the request.",409);const checkedAt=new Date();const r=refundSnapshot(await sandboxRefundRequest(config,"read",row.refund.refundId),row.paymentId,row.refund.refundId);if(!r)return failure("Refund details did not match.",502);await prisma.sandboxRefund.updateMany({where:{id:row.refund.id,OR:[{checkedAt:null},{checkedAt:{lt:checkedAt}}]},data:{status:r.status,checkedAt}});return NextResponse.json({success:true,message:`Sandbox refund: ${r.status}.`});
 }
 if(!refundEligible(row))return failure("Only one refund request per verified test payment is allowed.",409);
 const payment=await sandboxRequest(config,"payments",row.paymentId);if(!verifiedPayment(payment,row.sessionId,row.paymentId,row.reference))return failure("Provider did not confirm an unrefunded ₹100 sandbox payment.",409);
 const reserved=await prisma.$transaction(async tx=>{const r=await tx.sandboxRefund.create({data:{checkoutId:row.id,actorId:p.user.id}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,entity:"SandboxRefund",entityId:r.id,action:"REQUEST_SANDBOX_REFUND"}});return r;},{isolationLevel:"Serializable"});
 try{const r=refundSnapshot(await sandboxRefundRequest(config,"create",row.paymentId,`HSJA-TEST-REFUND-${reserved.id}`),row.paymentId);if(!r)throw new Error("MISMATCH");await prisma.sandboxRefund.update({where:{id:reserved.id},data:{...r,checkedAt:new Date()}});return NextResponse.json({success:true,message:`Sandbox refund: ${r.status}. No real money moved.`});}catch{await prisma.sandboxRefund.updateMany({where:{id:reserved.id,status:"RESERVED"},data:{status:"UNKNOWN",checkedAt:new Date()}});return failure("Refund outcome unknown. Inspect the sandbox dashboard; no repeat request permitted.",502);}
 }catch{return failure("Refund request not confirmed. Check scopes and sandbox history before any further action.",409);}}

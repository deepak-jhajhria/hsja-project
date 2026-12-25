import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { webhookConfig } from "@/lib/zoho-sandbox-server";
import { parseSandboxEvent, validWebhookSignature } from "@/lib/zoho-sandbox-policy";
export async function POST(req:Request) {
  const config = webhookConfig();
  if (!config) return new NextResponse(null,{status:503});
  const reader = req.body?.getReader();
  if (!reader) return new NextResponse(null,{status:400});
  const chunks: Uint8Array[] = []; let size=0;
  try {
    for (;;) { const {done,value}=await reader.read(); if(done)break; size+=value.length; if(size>131072){await reader.cancel();return new NextResponse(null,{status:413});} chunks.push(value); }
    const raw=Buffer.concat(chunks);
    if (!validWebhookSignature(raw,req.headers.get("x-zoho-webhook-signature")||"",config.key)) return new NextResponse(null,{status:401});
    const event=parseSandboxEvent(JSON.parse(raw.toString("utf8")),config.account);
    if (!event) return new NextResponse(null,{status:400});
    const row=await prisma.sandboxCheckout.findFirst({where:{organizationId:config.organizationId,accountId:config.account,sessionId:event.sessionId},select:{id:true}});
    // Ignore unrelated diagnostic sessions. Store only safe event metadata; never raw payload or customer details.
    if (!row) return NextResponse.json({received:true,matched:false});
    await prisma.sandboxWebhookEvent.createMany({data:[{eventId:event.eventId,checkoutId:row.id,eventType:event.type,paymentId:event.paymentId}],skipDuplicates:true});
    return NextResponse.json({received:true,matched:true});
  } catch { return new NextResponse(null,{status:503}); }
}

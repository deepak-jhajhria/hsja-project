import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {csv} from "@/lib/csv";
export async function GET(){const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const entries=await prisma.ngoLedgerEntry.findMany({where:{organizationId:p.organizationId},orderBy:{day:"desc"},take:10000});return new Response(csv([["Reference","Kind","Category","Amount INR","Date","Status","Void reason"],...entries.map(x=>[x.reference,x.kind,x.category,x.amount.toFixed(2),x.day.toISOString().slice(0,10),x.status,x.voidReason])]),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=hsja-ngo-ledger.csv","Cache-Control":"no-store"}});}

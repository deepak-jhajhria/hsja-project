import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {consumeRateLimit} from "@/lib/security/rate-limit";
const schema=z.object({name:z.string().trim().min(2).max(120),email:z.string().trim().email().max(254),phone:z.string().trim().regex(/^[6-9][0-9]{9}$/),amount:z.coerce.number().finite().min(1).max(1000000),purpose:z.enum(["GENERAL","EDUCATION","WOMEN_EMPOWERMENT","COMMUNITY"]),anonymous:z.boolean().default(false),utr:z.string().trim().min(8).max(40).regex(/^[A-Za-z0-9-]+$/),pan:z.string().trim().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/).optional().or(z.literal("")),address:z.string().max(500).optional()});
export async function POST(req:Request){
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 if(!(await consumeRateLimit({key:"donation:"+ip,limit:8,windowMs:3600000})).allowed)return NextResponse.json({message:"Too many submissions. Try again later."},{status:429});
 const parsed=schema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({message:"Please correct the highlighted fields.",errors:parsed.error.flatten().fieldErrors},{status:400});
 const organizationId=await getPublicOrganizationId();if(!organizationId)return NextResponse.json({message:"Donation service unavailable."},{status:503});
 const d=parsed.data;
 try{
  const duplicate=await prisma.donation.findFirst({where:{organizationId,utr:{equals:d.utr,mode:"insensitive"},status:{in:["PENDING","VERIFIED"]}}});
  if(duplicate)return NextResponse.json({message:"This UPI reference was already submitted."},{status:409});
  const reference="HSJA-DON-"+new Date().getFullYear()+"-"+randomUUID().slice(0,8).toUpperCase();
  const row=await prisma.donation.create({data:{organizationId,reference,name:d.anonymous?"Anonymous donor":d.name,email:d.email,phone:d.phone,amount:d.amount,purpose:d.purpose,anonymous:d.anonymous,utr:d.utr,pan:d.pan||null,address:d.address||null,status:"PENDING"}});
  return NextResponse.json({success:true,id:row.id,reference:row.reference,status:row.status},{headers:{"Cache-Control":"no-store"}});
 }catch(e){console.error("Donation submission",e);return NextResponse.json({message:"Unable to save donation details."},{status:500});}
}

import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {applicationPdf} from "@/lib/recruitment-pdf";
import {jobDetailsForDisplay} from "@/lib/recruitment-policy";
const schema=z.object({reference:z.string().regex(/^HSJA-JOB-[A-F0-9]{16}$/),secret:z.string().regex(/^[a-f0-9]{64}$/)});
export async function POST(req:Request){try{
 const rate=await consumeRateLimit({key:`application-pdf:${req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown"}`,limit:30,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Try again later."},{status:429});
 const d=schema.safeParse(await req.json().catch(()=>null));if(!d.success)return NextResponse.json({message:"Enter your reference and private tracking code."},{status:400});
 const organizationId=await getPublicOrganizationId();if(!organizationId)return NextResponse.json({message:"Applications unavailable."},{status:503});
 const r=await prisma.publicApplication.findFirst({where:{organizationId,kind:"JOB",reference:d.data.reference,trackingHash:createHash("sha256").update(d.data.secret).digest("hex")},select:{reference:true,name:true,email:true,phone:true,qualification:true,statement:true,createdAt:true,jobId:true,job:{select:{title:true}},jobDetails:true,documents:{select:{documentKey:true,fileData:true}}}});
 if(!r)return NextResponse.json({message:"Invalid reference or tracking code."},{status:404});
 const details=jobDetailsForDisplay(r.jobDetails);const docs=new Map(r.documents.map(x=>[x.documentKey,x.fileData]));if(!docs.has("aadhaar-card")||!docs.has("candidate-signature"))return NextResponse.json({message:"Upload both the masked Aadhaar copy and candidate signature before downloading the application PDF. Use the application status page to complete missing uploads."},{status:409});
 return new NextResponse(new Uint8Array(applicationPdf({...r,jobDetails:details,photoBytes:docs.get("profile-photo")??null,signatureBytes:docs.get("candidate-signature")??null})),{headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${r.reference}.pdf"`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow"}});
 }catch{return NextResponse.json({message:"Unable to generate PDF."},{status:500});}}

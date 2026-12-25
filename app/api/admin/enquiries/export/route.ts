import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {csv} from "@/lib/csv";
export async function GET(){const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"COMMUNICATION");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const rows=await prisma.contactMessage.findMany({where:{organizationId:p.organizationId},orderBy:{createdAt:"desc"},take:10000,include:{assignedTo:{select:{name:true}}}});return new Response(csv([["Reference","Name","Category","Status","Created","Follow up","Assignee"],...rows.map(r=>[r.reference,r.name,r.category,r.status,r.createdAt.toISOString(),r.followUpAt?.toISOString().slice(0,10),r.assignedTo?.name])]),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=hsja-enquiries.csv","Cache-Control":"no-store"}});}

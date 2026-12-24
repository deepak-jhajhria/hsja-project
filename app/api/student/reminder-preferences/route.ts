import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkStudentPermission} from "@/lib/auth/student-permissions";
export async function POST(req:Request){const p=await checkStudentPermission();if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const r=z.object({allow:z.enum(["yes","no"])}).safeParse(await req.json().catch(()=>null));if(!r.success)return NextResponse.json({message:"Invalid preference."},{status:400});const result=await prisma.user.updateMany({where:{id:p.user.id,status:"ACTIVE"},data:{allowOptionalReminders:r.data.allow==="yes"}});return NextResponse.json(result.count?{success:true}:{message:"Access denied."},{status:result.count?200:403});}

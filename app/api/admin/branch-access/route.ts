import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";
const schema=z.object({branchId:z.string().uuid(),allowAdmissionConfirmation:z.enum(["true","false"]),allowPaymentRequest:z.enum(["true","false"]),allowBatchEditing:z.enum(["true","false"]).optional(),allowStudentRegistration:z.enum(["true","false"]).optional()});
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid delegation."},{status:400});const d=parsed.data;
 try{await prisma.$transaction(async tx=>{const result=await tx.branch.updateMany({where:{id:d.branchId,organizationId:p.organizationId},data:{allowAdmissionConfirmation:d.allowAdmissionConfirmation==="true",allowPaymentRequest:d.allowPaymentRequest==="true",allowBatchEditing:d.allowBatchEditing===undefined?undefined:d.allowBatchEditing==="true",allowStudentRegistration:d.allowStudentRegistration===undefined?undefined:d.allowStudentRegistration==="true"}});if(result.count!==1)throw new Error("NOT_FOUND");await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:`BRANCH_DELEGATION_ADMISSION_${d.allowAdmissionConfirmation}_PAYMENT_${d.allowPaymentRequest}_BATCH_${d.allowBatchEditing??"UNCHANGED"}_REGISTER_${d.allowStudentRegistration??"UNCHANGED"}`,entity:"Branch",entityId:d.branchId}});},{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Unable to save branch delegation."},{status:409});}
}

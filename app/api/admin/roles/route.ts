import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
const input=z.object({userId:z.string().uuid(),grant:z.boolean(),preset:z.enum(["FULL","NGO_ONLY"]).optional()}).refine(d=>d.grant||d.preset===undefined);
export async function POST(req:Request){
  const p=await checkApiPermission(["SUPER_ADMIN"]);
  if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
  try{
    const parsed=input.safeParse(await req.json());
    if(!parsed.success)return NextResponse.json({message:"Invalid role request."},{status:400});
    const {userId,grant,preset}=parsed.data;
    if(userId===p.user.id)return NextResponse.json({message:"Self role changes are not permitted."},{status:400});
    await prisma.$transaction(async tx=>{
      const user=await tx.user.findFirst({where:{id:userId,status:"ACTIVE",OR:[{branchMemberships:{some:{branch:{organizationId:p.organizationId},role:{in:["TEACHER","STAFF","BRANCH_ADMIN"]},status:"ACTIVE"}}},{organizationRoles:{some:{organizationId:p.organizationId}}}],NOT:{organizationRoles:{some:{organizationId:{not:p.organizationId}}}}}});
      if(!user)throw new Error("User is not eligible for this organisation.");
      const roleKey={organizationId:p.organizationId,userId,role:"CENTRAL_ADMIN" as const};
      if(grant&&preset==="NGO_ONLY"){
        // Create the restricted role atomically. Never grant full access temporarily.
        // Existing central grants must be changed explicitly via action delegation.
        const existing=await tx.organizationRole.findFirst({where:{organizationId:p.organizationId,userId,role:{in:["SUPER_ADMIN","CENTRAL_ADMIN"]}}});
        if(existing)throw new Error("Existing administrator.");
        await tx.organizationRole.create({data:{...roleKey,actionGrants:["NGO"]}});
      }else if(grant){
        await tx.organizationRole.upsert({where:{organizationId_userId_role:roleKey},update:{},create:roleKey});
      }else{
        await tx.organizationRole.deleteMany({where:roleKey});
      }
      await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:grant?(preset==="NGO_ONLY"?"GRANT_CENTRAL_ADMIN_NGO_ONLY":"GRANT_CENTRAL_ADMIN"):"REVOKE_CENTRAL_ADMIN",entity:"User",entityId:userId}});
    },{isolationLevel:"Serializable"});
    return NextResponse.json({success:true});
  }catch{
    return NextResponse.json({message:"Role change denied or failed. For an existing central administrator, use Admin action delegation."},{status:400});
  }
}

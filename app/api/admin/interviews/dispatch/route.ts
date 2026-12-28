import {NextResponse} from "next/server";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {dispatchPendingRecruitmentEmails} from "@/lib/recruitment-notifications";

export async function POST(){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"APPLICATIONS");
 if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const rate=await consumeRateLimit({key:`recruitment-email-dispatch:${p.organizationId}`,limit:10,windowMs:3600000});
 if(!rate.allowed)return NextResponse.json({message:"Email dispatch limit reached. Try again later."},{status:429});
 const result=await dispatchPendingRecruitmentEmails(p.organizationId);
 return NextResponse.json({success:true,...result,message:result.notConfigured?"Email provider is not configured. Pending emails have been kept safely in the queue.":`${result.accepted} email(s) accepted by Resend. ${result.pending} email(s) remain queued.${result.limitReached?" The free 100-per-24-hour limit has been reached.":""}${result.failed?` ${result.failed} email(s) failed and need review.`:""}`},{headers:{"Cache-Control":"no-store"}});
}

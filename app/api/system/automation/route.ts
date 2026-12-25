import {NextResponse} from "next/server";
import {z} from "zod";
import {validSchedulerAuth} from "@/lib/scheduler-auth";
import {executeAutomation,automationGate} from "@/lib/automation-server";
export const maxDuration=60;
export async function POST(req:Request){
 const org=z.string().uuid().safeParse(process.env.HSJA_SCHEDULER_ORGANIZATION_ID);
 const headers={"Cache-Control":"no-store"};
 if(process.env.HSJA_SCHEDULER_ENABLED!=="true"||!org.success||!automationGate(org.data))return NextResponse.json({message:"Scheduler unavailable."},{status:404,headers});
 if(!validSchedulerAuth(req.headers.get("authorization"),process.env.HSJA_SCHEDULER_SECRET))return NextResponse.json({message:"Unauthorized."},{status:401,headers});
 try{const run=await executeAutomation(org.data,null);return NextResponse.json({success:true,runId:run.id,status:run.status,feeCount:run.feeCount,complianceStatus:run.complianceStatus},{headers});}
 catch{return NextResponse.json({message:"Execution not confirmed. Inspect history before retrying."},{status:409,headers});}
}

import {NextResponse} from "next/server";
import {z} from "zod";
import {validSchedulerAuth} from "@/lib/scheduler-auth";
import {dispatchReminders} from "@/lib/dispatch-reminders";
export async function POST(req:Request){
 const org=z.string().uuid().safeParse(process.env.HSJA_SCHEDULER_ORGANIZATION_ID);
 if(process.env.HSJA_SCHEDULER_ENABLED!=="true"||!org.success)return NextResponse.json({message:"Scheduler unavailable."},{status:404});
 if(!validSchedulerAuth(req.headers.get("authorization"),process.env.HSJA_SCHEDULER_SECRET))return NextResponse.json({message:"Unauthorized."},{status:401});
 try{return NextResponse.json({success:true,...await dispatchReminders(org.data,null)},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({message:"Dispatch failed; retry safely."},{status:409});}
}

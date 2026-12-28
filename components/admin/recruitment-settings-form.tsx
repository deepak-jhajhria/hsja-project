"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import type {RecruitmentSettings} from "@/lib/recruitment-settings";

export function RecruitmentSettingsForm({settings}:{settings:RecruitmentSettings}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[success,setSuccess]=useState(false);
 const router=useRouter();
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(busy)return;setBusy(true);setMessage("");setSuccess(false);
  const data=new FormData(event.currentTarget);
  const payload={applicationStartDate:String(data.get("applicationStartDate")||""),applicationEndDate:String(data.get("applicationEndDate")||""),interviewStartDate:String(data.get("interviewStartDate")||""),interviewEndDate:String(data.get("interviewEndDate")||""),salaryNote:String(data.get("salaryNote")||""),enabled:data.get("enabled")==="on"};
  try{const response=await fetch("/api/admin/recruitment/settings",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const result=await response.json();if(!response.ok)throw new Error(result.message||"Unable to save settings.");setMessage(result.message||"Saved.");setSuccess(true);router.refresh();}
  catch(error){setMessage(error instanceof Error?error.message:"Unable to save settings.");}
  finally{setBusy(false);}
 }
 return <form onSubmit={submit} className="hsja-card hsja-form space-y-5 p-5">
  <div><h2 className="text-lg font-bold">Application schedule</h2><p className="text-sm text-muted-foreground">Dates are interpreted in India Standard Time. The server enforces the opening and closing dates; hiding the form alone is not the security control.</p></div>
  <div className="grid gap-3 sm:grid-cols-2">
   <label>Application start date *<input name="applicationStartDate" type="date" defaultValue={settings.applicationStartDate} required/></label>
   <label>Application closing date *<input name="applicationEndDate" type="date" defaultValue={settings.applicationEndDate} required/></label>
   <label>Tentative interview start *<input name="interviewStartDate" type="date" defaultValue={settings.interviewStartDate} required/></label>
   <label>Tentative interview end *<input name="interviewEndDate" type="date" defaultValue={settings.interviewEndDate} required/></label>
  </div>
  <div className="rounded-lg border bg-muted/30 p-3 text-sm"><strong>Age eligibility: 18–50 years</strong><p className="mt-1 text-muted-foreground">Age is calculated on the application closing date. The cutoff date follows the closing date automatically. For the current schedule the cutoff is {settings.ageCutoffDate}.</p></div>
  <label>Salary / remuneration notice *<textarea name="salaryNote" rows={3} maxLength={600} minLength={10} defaultValue={settings.salaryNote} required/><span className="text-xs text-muted-foreground">Do not enter an invented salary amount. Add only the approved post-wise remuneration information.</span></label>
  <label className="flex items-start gap-2"><input name="enabled" type="checkbox" defaultChecked={settings.enabled}/><span><strong>Recruitment schedule enabled</strong><span className="block text-xs text-muted-foreground">Uncheck to pause public applications. The separate production launch approval and environment flags must still be enabled.</span></span></label>
  <button disabled={busy} className="hsja-button hsja-button-primary">{busy?"Saving…":"Save recruitment settings"}</button>
  {message&&<p role={success?"status":"alert"} className="text-sm">{message}</p>}
 </form>;
}

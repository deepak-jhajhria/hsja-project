"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
export function RecruitmentEmailDispatchButton({pending}:{pending:number}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");const router=useRouter();
 async function dispatch(){if(busy||pending===0)return;setBusy(true);setMessage("");try{const response=await fetch("/api/admin/interviews/dispatch",{method:"POST",cache:"no-store"});const result=await response.json();if(!response.ok)throw new Error(result.message||"Email dispatch failed.");setMessage(result.message||"Email queue processed.");router.refresh();}catch(error){setMessage(error instanceof Error?error.message:"Email dispatch failed.");}finally{setBusy(false);}}
 return <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={busy||pending===0} onClick={dispatch} className="hsja-button hsja-button-outline">{busy?"Sending queued emails…":`Send queued emails (${pending})`}</button>{message&&<p role="status" className="text-sm">{message}</p>}</div>;
}

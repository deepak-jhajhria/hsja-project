"use client";
import {useState,type FormEvent,type ReactNode} from "react";
import {useRouter} from "next/navigation";
export function FinanceForm({action,children,label,endpoint="/api/admin/finance"}:{action:string;children:ReactNode;label:string;endpoint?:string}){
 const router=useRouter();const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form));setBusy(true);setMessage("");try{const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,action})});const d=await res.json();setMessage(res.ok?(d.message||`Saved${typeof d.count==="number"?` (${d.count})`:""}.`):d.message||"Request not confirmed.");if(res.ok){form.reset();}router.refresh();}catch{setMessage("Request not confirmed. Refresh history before retrying.");}finally{setBusy(false);}}
 return <form onSubmit={submit} className="hsja-form space-y-2"><fieldset disabled={busy} className="space-y-2">{children}<label className="flex items-center gap-2"><input className="!w-auto" type="checkbox" name="confirm" value="yes" required/> I confirm this reviewed request</label><button className="hsja-button hsja-button-primary" type="submit">{busy?"Processing…":label}</button></fieldset>{message&&<p role="status" className="break-words text-sm">{message}</p>}</form>;
}

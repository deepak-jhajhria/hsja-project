"use client";
import {useState,useRef,type FormEvent} from "react";
import {useRouter} from "next/navigation";
export function ActionForm({endpoint,children,label="Save",method="POST",className="hsja-card hsja-form space-y-3 p-4"}:{endpoint:string;children:React.ReactNode;label?:string;method?:"POST"|"PATCH";className?:string}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");const router=useRouter();const requestId=useRef<string|null>(null);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage("");try{const data=Object.fromEntries(new FormData(e.currentTarget));if(!requestId.current)requestId.current=crypto.randomUUID();const res=await fetch(endpoint,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify({...data,requestId:requestId.current})});const result=await res.json();if(!res.ok)throw new Error(result.message||result.error||"Unable to save.");requestId.current=null;setMessage("Saved successfully.");router.refresh();}catch(e){setMessage(e instanceof Error?e.message:"Unable to save.");}finally{setBusy(false);}}
 return <form className={className} onSubmit={submit}>{children}<button disabled={busy} className="hsja-button hsja-button-primary">{busy?"Saving…":label}</button>{message&&<p role="status" className="text-sm break-words">{message}</p>}</form>;
}

"use client";
import {useState} from "react";
import Link from "next/link";
import {centralAccessLabels, type centralAccessKind} from "@/lib/auth/admin-role-label";
import {useRouter} from "next/navigation";

type User={id:string;name:string;email:string|null;central:boolean;superAdmin:boolean;access:ReturnType<typeof centralAccessKind>};
export function RoleEditor({users}:{users:User[]}){
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function change(userId:string,grant:boolean,preset?:"FULL"|"NGO_ONLY"){
    const prompt=!grant?"Revoke central administration access?":preset==="NGO_ONLY"?"Grant NGO-only central access? Existing branch roles remain unchanged.":"Grant full central administration access to this user?";
    if(!confirm(prompt))return;
    setBusy(true);
    try{
      const r=await fetch("/api/admin/roles",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId,grant,preset})});
      const b=await r.json();
      if(!r.ok)throw new Error(b.message);
      setMessage("Role updated.");router.refresh();
    }catch(e){setMessage(e instanceof Error?e.message:"Failed");}finally{setBusy(false);}
  }
  return <div className="space-y-3">
    {message&&<p role="status">{message}</p>}
    {users.map(u=><article key={u.id} className="hsja-card flex flex-wrap items-center justify-between gap-3 p-4">
      <div><strong>{u.name}</strong><p className="text-sm">{u.email||"No email"}</p><p>{u.superAdmin?"Super Admin":u.central?centralAccessLabels[u.access]:"Staff / branch member"}</p></div>
      {u.superAdmin?<p className="text-sm">Super Admin access is not changed here.</p>:u.central?<div className="flex flex-wrap gap-2"><Link href="/admin/action-permissions" className="hsja-button hsja-button-outline">Edit grants</Link><button disabled={busy} className="hsja-button hsja-button-outline" onClick={()=>void change(u.id,false)}>{u.access==="NGO_ONLY"?"Revoke NGO Admin access":"Revoke central role"}</button></div>:<div className="flex flex-wrap gap-2">
        <button disabled={busy} className="hsja-button hsja-button-outline" onClick={()=>void change(u.id,true,"NGO_ONLY")}>Grant NGO-only role</button>
        <button disabled={busy} className="hsja-button hsja-button-outline" onClick={()=>void change(u.id,true,"FULL")}>Grant full central role</button>
      </div>}
    </article>)}
    {!users.length&&<p>No eligible users.</p>}
  </div>;
}

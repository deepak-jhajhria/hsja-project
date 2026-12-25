"use client";
import { useRef, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
type Widget = { requestPaymentMethod(options: Record<string,unknown>): Promise<unknown>; close(): Promise<void> };
type WidgetConstructor = new (config: {account_id:string;domain:string;otherOptions:{api_key:string;is_test_mode:true}}) => Widget;
const widgetConstructor = () => (window as unknown as {ZPayments?: WidgetConstructor}).ZPayments;
export function ZohoSandboxCheckout({enabled}:{enabled:boolean}) {
  const router=useRouter();
  const [ready,setReady]=useState(false), [busy,setBusy]=useState(false),[message,setMessage]=useState("");
  const running=useRef(false);
  async function start(purpose:"FEE_TEST"|"DONATION_TEST") {
    if(running.current)return;
    const Constructor=widgetConstructor();
    if(!enabled||!Constructor){setMessage("Sandbox widget is not ready.");return;}
    running.current=true;setBusy(true);setMessage("");
    let widget:Widget|undefined;
    let id:string|undefined;
    try {
      id=crypto.randomUUID();
      const res=await fetch("/api/admin/zoho-sandbox",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"create",id,purpose})});
      const data=await res.json();
      if(!res.ok) {setMessage(data.message||"Session not confirmed.");return;}
      widget=new Constructor({account_id:data.account,domain:"IN",otherOptions:{api_key:data.apiKey,is_test_mode:true}});
      try{await widget.requestPaymentMethod({amount:data.amount,currency_code:"INR",payments_session_id:data.sessionId,currency_symbol:"₹",business:"HSJA Sandbox",description:"Simulated payment only — no actual fees or donation",reference_number:data.reference});}catch{/* Closed or unsuccessful checkout is not proof of failure. */}
      const verify=await fetch("/api/admin/zoho-sandbox",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"check",id})});
      const outcome=await verify.json();
      setMessage(verify.ok?(outcome.verified?"Sandbox payment verified by Zoho API. No real balance changed.":`Not verified. Provider session status: ${outcome.providerStatus}. Use Check status later.`):(outcome.message||"Check status later."));
    }catch{setMessage("Test interrupted. Review the session history before trying again.");}
    finally{try{await widget?.close();}catch{/* The widget may already be closed. */}running.current=false;setBusy(false);router.refresh();}
  }
  return <section className="hsja-card p-4 space-y-3"><h2 className="text-xl font-bold">Simulated checkout · ₹100.00</h2><p>Use only Zoho sandbox test details. Never enter real bank, card, UPI PIN or donor information.</p>{enabled&&<Script src="https://static.zohocdn.com/zpay/zpay-js/v1/zpayments.js" strategy="afterInteractive" onReady={()=>setReady(!!widgetConstructor())} onError={()=>setMessage("Zoho widget could not load. Check network or browser extensions.")}/>}<div className="flex flex-wrap gap-3"><button className="hsja-button hsja-button-primary" disabled={!enabled||!ready||busy} onClick={()=>void start("FEE_TEST")}>Test student fee</button><button className="hsja-button hsja-button-outline" disabled={!enabled||!ready||busy} onClick={()=>void start("DONATION_TEST")}>Test domestic donation</button></div>{enabled&&!ready&&<p>Loading test widget…</p>}{busy&&<p>Test in progress…</p>}{message&&<p role="status" className="break-words">{message}</p>}</section>;
}
export function ZohoCheckStatus({id,enabled}:{id:string;enabled:boolean}){
  const [busy,setBusy]=useState(false),[message,setMessage]=useState("");const router=useRouter();
  async function check(){setBusy(true);setMessage("");try{const res=await fetch("/api/admin/zoho-sandbox",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"check",id})});const d=await res.json();setMessage(res.ok?(d.verified?"Verified test payment.":`Not verified: ${d.providerStatus}`):d.message||"Status not confirmed.");router.refresh();}catch{setMessage("Status request failed.");}finally{setBusy(false);}}
  return <div><button disabled={!enabled||busy} onClick={()=>void check()} className="hsja-button hsja-button-outline">{busy?"Checking…":"Check status"}</button>{message&&<p role="status">{message}</p>}</div>;
}

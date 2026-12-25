"use client";
import {useState} from "react";
import {ActionForm} from "@/components/portal/action-form";
import {homeBlocks,type HomeBlock} from "@/lib/homepage-layout";
const labels:Record<HomeBlock,string>={"quick-links":"Quick links","about-mission":"About and mission",journey:"Journey",objectives:"Objectives",initiatives:"Initiatives",impact:"Impact and transparency",values:"Values","education-career":"Education and career",team:"Team",events:"Events",news:"News",join:"Get involved",faq:"FAQs"};
export function HomepageOrderEditor({initial}:{initial:HomeBlock[]}){
 const [order,setOrder]=useState(initial);
 function move(index:number,delta:number){setOrder(old=>{const target=index+delta;if(target<0||target>=old.length)return old;const next=[...old];[next[index],next[target]]=[next[target],next[index]];return next;});}
 return <ActionForm endpoint="/api/admin/homepage-layout" label="Publish homepage layout">
  <input type="hidden" name="action" value="save"/><input type="hidden" name="order" value={order.join("\n")}/>
  <p className="text-sm">Arrange the visible sections. Hidden sections are not deleted. Nothing changes on the public page until you publish.</p>
  <ol className="space-y-2">{order.map((key,i)=><li key={key} className="flex flex-wrap items-center gap-2 rounded-lg border p-3"><span className="min-w-0 flex-1 font-semibold">{i+1}. {labels[key]}</span><button type="button" className="hsja-button hsja-button-outline" aria-label={`Move ${labels[key]} up`} disabled={i===0} onClick={()=>move(i,-1)}>Up</button><button type="button" className="hsja-button hsja-button-outline" aria-label={`Move ${labels[key]} down`} disabled={i===order.length-1} onClick={()=>move(i,1)}>Down</button><button type="button" className="hsja-button hsja-button-outline" onClick={()=>setOrder(old=>old.filter(k=>k!==key))}>Hide</button></li>)}</ol>
  {!order.length&&<p>No optional sections visible. Hero and contact remain.</p>}
  <h2 className="font-semibold">Hidden sections</h2><div className="flex flex-wrap gap-2">{homeBlocks.filter(k=>!order.includes(k)).map(key=><button key={key} type="button" className="hsja-button hsja-button-outline" onClick={()=>setOrder(old=>[...old,key])}>Show {labels[key]}</button>)}</div>
  <button type="button" className="hsja-button hsja-button-outline" onClick={()=>setOrder([...initial])}>Undo unsaved layout edits</button>
 </ActionForm>;
}

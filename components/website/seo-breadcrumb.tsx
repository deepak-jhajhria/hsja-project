import Link from "next/link";
import {brandOrigin,safeJsonLd} from "@/lib/brand-seo";
import {indexingEnabled} from "@/lib/deployment-policy";

type Crumb={label:string;path:string};
/** Only internal, known public routes are supplied by server pages. */
export function SeoBreadcrumb({parent,current}:{parent?:Crumb;current:Crumb}){
  const items:Crumb[]=[{label:"Home",path:"/"},...(parent?[parent]:[]),current];
  const graph={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.label,item:`${brandOrigin}${item.path}`}))};
  return <><nav aria-label="Breadcrumb" className="mb-4 flex min-w-0 flex-wrap items-center gap-2 text-sm text-muted-foreground">{items.map((item,i)=><span key={item.path} className="min-w-0 break-words">{i>0&&<span aria-hidden="true" className="mr-2">/</span>}{i===items.length-1?<span aria-current="page">{item.label}</span>:<Link href={item.path} className="font-medium text-primary hover:underline">{item.label}</Link>}</span>)}</nav>{indexingEnabled(process.env)&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(graph)}}/>}</>;
}

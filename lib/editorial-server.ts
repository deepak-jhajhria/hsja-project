import type {Metadata} from "next";
import {connection} from "next/server";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {hindiCopy} from "@/lib/hindi-content-policy";
import {englishEditorialDefaults} from "@/lib/editorial-defaults";
import {editorialPath,languageAlternates,readEditorial,type EditorialCopy} from "@/lib/editorial-policy";

export function editorialBaseline(key:string,hindi:unknown):EditorialCopy|null{
 if(key.startsWith("hi-")){
  const copy=hindiCopy(key.slice(3),hindi);if(!copy)return null;
  return {...copy,seoTitle:copy.title.slice(0,100),seoDescription:copy.body.slice(0,320)};
 }
 if(!Object.prototype.hasOwnProperty.call(englishEditorialDefaults,key))return null;
 return {...englishEditorialDefaults[key as keyof typeof englishEditorialDefaults]};
}
export async function loadEditorial(key:string):Promise<EditorialCopy|null>{
 const id=await getPublicOrganizationId();
 const org=id?await prisma.organization.findUnique({where:{id},select:{websiteEditorial:true,hindiContent:true}}):null;
 return readEditorial(org?.websiteEditorial)[key]?.published??editorialBaseline(key,org?.hindiContent);
}
export async function editorialMetadata(key:string):Promise<Metadata>{
 await connection();
 const copy=await loadEditorial(key),path=editorialPath(key);
 if(!copy||!path)return {title:"Page not found",robots:{index:false,follow:false}};
 const alternates=languageAlternates(key);
 return {title:copy.seoTitle,description:copy.seoDescription,alternates:{canonical:path,...(alternates?{languages:alternates}:{})},openGraph:{type:"website",siteName:"HSJA HINDWAN SEVA JYOTI ASSOCIATION",title:copy.seoTitle,description:copy.seoDescription,url:path,locale:key.startsWith("hi-")?"hi_IN":"en_IN"},twitter:{card:"summary",title:copy.seoTitle,description:copy.seoDescription}};
}

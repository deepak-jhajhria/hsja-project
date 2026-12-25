import type {Metadata} from "next";
import {brandIcon,brandName,staticSeo} from "@/lib/brand-seo";
export function publicPageMetadata(path:string,title:string,description:string):Metadata {
  return {title,description,alternates:{canonical:path},openGraph:{type:"website",siteName:brandName,title,description,url:path,locale:"en_IN",images:[{url:brandIcon,alt:brandName}]},twitter:{card:"summary",title,description,images:[brandIcon]}};
}
export function staticPageMetadata(path:keyof typeof staticSeo):Metadata {
  const {title,description}=staticSeo[path];return publicPageMetadata(path,title,description);
}

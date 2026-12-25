import {englishEditorialDefaults} from "./editorial-defaults";
import {hindiPages,isHindiPage} from "./hindi-pages";

export const editorialKeys=[...Object.keys(englishEditorialDefaults),"hi-home",...Object.keys(hindiPages).map(k=>`hi-${k}`)];
export type EditorialCopy={title:string;body:string;seoTitle:string;seoDescription:string};
export type EditorialEntry={revision:number;draft?:EditorialCopy;published?:EditorialCopy};
export type EditorialStore=Record<string,EditorialEntry>;
export type EditorialAction="save"|"publish"|"discard"|"restore";
export const isEditorialKey=(key:string)=>editorialKeys.includes(key);
export function editorialPath(key:string):string|null{
 if(!isEditorialKey(key))return null;
 if(key==="home")return "/";
 if(key==="hi-home")return "/hi";
 return key.startsWith("hi-")?`/hi/${key.slice(3)}`:`/${key}`;
}
export function languageAlternates(key:string):Record<string,string>|undefined{
 const path=editorialPath(key);if(!path)return undefined;
 const en=key.startsWith("hi-")?key.slice(3):key;
 if(en!=="home"&&!isHindiPage(en))return undefined;
 return {"en-IN":en==="home"?"/":`/${en}`,"hi-IN":en==="home"?"/hi":`/hi/${en}`};
}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
function text(v:unknown,min:number,max:number,multi=false):string|null{
 if(typeof v!=="string")return null;
 const s=v.trim();
 if(s.length<min||s.length>max||/[<>]/.test(s)||Array.from(s).some(c=>{const n=c.charCodeAt(0);return n===127||(n<32&&!(multi&&[9,10,13].includes(n)));}))return null;
 return s;
}
export function validateEditorialCopy(v:unknown):EditorialCopy|null{
 if(!record(v))return null;
 const title=text(v.title,2,150),body=text(v.body,5,2000,true),seoTitle=text(v.seoTitle,2,100),seoDescription=text(v.seoDescription,5,320);
 return title&&body&&seoTitle&&seoDescription?{title,body,seoTitle,seoDescription}:null;
}
export function readEditorial(raw:unknown):EditorialStore{
 const out:EditorialStore={};if(!record(raw))return out;
 for(const k of editorialKeys){const e=raw[k];if(!record(e)||typeof e.revision!=="number"||!Number.isSafeInteger(e.revision)||e.revision<1)continue;
 const draft=validateEditorialCopy(e.draft),published=validateEditorialCopy(e.published);
 out[k]={revision:e.revision,...(draft?{draft}:{}),...(published?{published}:{})};}
 return out;
}
// The exact saved revision must be reviewed; publish never accepts new content.
export function changeEditorial(raw:unknown,key:string,revision:number,action:EditorialAction,copy?:unknown):EditorialStore|null{
 if(!isEditorialKey(key)||!Number.isSafeInteger(revision)||revision<0||revision>=Number.MAX_SAFE_INTEGER)return null;
 const store=readEditorial(raw),old=store[key]??{revision:0};
 if(old.revision!==revision)return null;
 const next:EditorialEntry={...old,revision:revision+1};
 switch(action){
  case "save": {const checked=validateEditorialCopy(copy);if(!checked)return null;next.draft=checked;break;}
  case "publish": if(!old.draft)return null;next.published=old.draft;delete next.draft;break;
  case "discard": if(!old.draft)return null;delete next.draft;break;
  case "restore": if(!old.published)return null;delete next.published;break;
  default:return null;
 }
 store[key]=next;return store;
}

import {Suspense} from "react";
import {connection} from "next/server";
import {editorialBaseline,loadEditorial} from "@/lib/editorial-server";
import type {EditorialCopy} from "@/lib/editorial-policy";

type Props={page:string;titleClass:string;bodyClass:string};
function Copy({copy,titleClass,bodyClass}:{copy:EditorialCopy;titleClass:string;bodyClass:string}){
 return <><h1 className={`${titleClass} break-words`}>{copy.title}</h1><p className={`${bodyClass} whitespace-pre-wrap break-words`}>{copy.body}</p></>;
}
async function Published(props:Props){
 await connection();const copy=await loadEditorial(props.page);return copy?<Copy copy={copy} titleClass={props.titleClass} bodyClass={props.bodyClass}/>:null;
}
export function EditorialIntro(props:Props){
 const baseline=editorialBaseline(props.page,null);
 return <Suspense fallback={baseline?<Copy copy={baseline} titleClass={props.titleClass} bodyClass={props.bodyClass}/>:null}><Published {...props}/></Suspense>;
}

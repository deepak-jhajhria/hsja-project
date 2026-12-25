const hasControl=(v:string,multiline=false)=>Array.from(v).some(c=>{const n=c.charCodeAt(0);return n===127||(n<32&&!(multiline&&[9,10,13].includes(n)));});
export type HindiOverride={title:string;body:string};
export function validHindiOverride(value:unknown):HindiOverride|null{
 if(!value||typeof value!=="object"||Array.isArray(value))return null;
 const d=value as Record<string,unknown>;
 if(typeof d.title!=="string"||typeof d.body!=="string")return null;
 const title=d.title.trim(),body=d.body.trim();
 if(title.length<2||title.length>150||body.length<5||body.length>2000||/[<>]/.test(title+body)||hasControl(title)||hasControl(body,true))return null;
 return {title,body};
}

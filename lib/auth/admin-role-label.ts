import {adminActions,parseActionGrants} from "./action-grants";
export function centralAccessKind(value:unknown):"FULL"|"NGO_ONLY"|"CUSTOM"|"NONE"|"INVALID"{
 if(value===null)return "FULL";
 const grants=parseActionGrants(value);
 if(!grants)return "INVALID";
 if(grants.length===0)return "NONE";
 if(grants.length===1&&grants[0]==="NGO")return "NGO_ONLY";
 if(grants.length===adminActions.length)return "FULL";
 return "CUSTOM";
}
export const centralAccessLabels={FULL:"Full Central Admin",NGO_ONLY:"NGO Admin (NGO-only)",CUSTOM:"Delegated Central Admin",NONE:"Central Admin (no delegated access)",INVALID:"Central Admin (invalid grants)"} as const;

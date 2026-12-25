export const adminActions=["ORGANISATION","EDUCATION","STUDENTS","STAFF","FINANCE","NGO","WEBSITE","COMMUNICATION","APPLICATIONS"] as const;
export type AdminAction=typeof adminActions[number];
export function parseActionGrants(value:unknown):AdminAction[]|null{if(!Array.isArray(value)||value.length>adminActions.length)return null;const seen=new Set<string>();for(const v of value){if(typeof v!=="string"||!adminActions.includes(v as AdminAction)||seen.has(v))return null;seen.add(v);}return value as AdminAction[];}
export function actionAllowed(role:string,grants:unknown,action:AdminAction){if(role==="SUPER_ADMIN")return true;if(role!=="CENTRAL_ADMIN")return false;if(grants===null)return true;return parseActionGrants(grants)?.includes(action)??false;}

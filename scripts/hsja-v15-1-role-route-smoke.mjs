// Mock the existing role route's authorization and persistence contract, not Zod/Prisma integration.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {dirname} from 'node:path';
const require=createRequire(import.meta.url);
let ts;try{ts=require('typescript')}catch{const path=process.env.HSJA_TEST_TSC_PATH;if(!path)throw new Error('Install TypeScript first.');ts=require(dirname(path)+'/../lib/typescript.js');}
function load(file,deps){const code=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;const mod={exports:{}};new Function('require','module','exports',code)(k=>{if(!(k in deps))throw new Error('Unexpected import '+k);return deps[k]},mod,mod.exports);return mod.exports;}
const chain={uuid:()=>chain,optional:()=>chain,refine:()=>chain,safeParse:data=>({success:true,data})};
const z={object:()=>chain,string:()=>chain,boolean:()=>chain,enum:()=>chain};
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
let allow=true,eligible=true,existing=null,audit=[],writes=[],transactions=0;
const org='test-organisation',actor='test-super',target='test-user';
const tx={user:{findFirst:async ({where})=>{eq(where.NOT.organizationRoles.some.organizationId.not,org);eq(where.status,'ACTIVE');return eligible?{id:target}:null;}},organizationRole:{findFirst:async()=>existing,create:async({data})=>{writes.push(['create',data]);existing=data;},upsert:async({create})=>{writes.push(['upsert',create]);existing=create;},deleteMany:async({where})=>{writes.push(['delete',where]);existing=null;}},auditLog:{create:async({data})=>audit.push(data)}};
const {POST}=load('app/api/admin/roles/route.ts',{'next/server':{NextResponse:{json:(v,o)=>Response.json(v,o)}},zod:{z},'@/lib/prisma':{prisma:{$transaction:async(fn,o)=>{transactions++;eq(o.isolationLevel,'Serializable');return fn(tx);}}},'@/lib/auth/api-permissions':{checkApiPermission:async roles=>{eq(roles,['SUPER_ADMIN']);return allow?{authorized:true,user:{id:actor},organizationId:org}:{authorized:false,message:'Denied',status:403};}}});
const send=(grant,preset,userId=target)=>POST(new Request('http://localhost/api/admin/roles',{method:'POST',body:JSON.stringify({userId,grant,preset})}));
let r=await send(true,'NGO_ONLY');eq(r.status,200);eq(existing,{organizationId:org,userId:target,role:'CENTRAL_ADMIN',actionGrants:['NGO']});eq(writes.length,1);eq(audit[0].action,'GRANT_CENTRAL_ADMIN_NGO_ONLY');eq(audit[0].actorId,actor);
r=await send(true,'NGO_ONLY');eq(r.status,400);eq(writes.length,1);
r=await send(false);eq(r.status,200);eq(existing,null);eq(writes[1],['delete',{organizationId:org,userId:target,role:'CENTRAL_ADMIN'}]);eq(audit[1].action,'REVOKE_CENTRAL_ADMIN');
r=await send(true,'FULL');eq(r.status,200);eq(writes[2][0],'upsert');eq(Object.hasOwn(writes[2][1],'actionGrants'),false);
allow=false;const before=transactions;r=await send(true,'NGO_ONLY');eq(r.status,403);eq(transactions,before);allow=true;r=await send(false,undefined,actor);eq(r.status,400);eq(transactions,before);
eligible=false;r=await send(false);eq(r.status,400);eq(writes.length,3);
console.log(`${n} V15.1 mocked role-route assertions passed (no real database, schema validator or auth provider).`);

// Exercise the actual route/report source with fake authorization and a fake Prisma transaction.
// This is a contract test, not a real database or browser test.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {dirname} from 'node:path';
const require=createRequire(import.meta.url);
let ts;try{ts=require('typescript')}catch{const path=process.env.HSJA_TEST_TSC_PATH;if(!path)throw new Error('Install TypeScript first.');ts=require(dirname(path)+'/../lib/typescript.js');}
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
function load(file,dependencies){const code=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;const mod={exports:{}};new Function('require','module','exports',code)(key=>{if(!(key in dependencies))throw new Error('Unexpected import '+key);return dependencies[key]},mod,mod.exports);return mod.exports;}
const finance=load('lib/finance-policy.ts',{}),timetable=load('lib/timetable-policy.ts',{});
const policy=load('lib/mobile-report-policy.ts',{'./finance-policy':finance,'./timetable-policy':{...timetable,todayIndia:()=> '2026-12-25'}});
const calls=[];const org='test-org';let fail=false;let txCount=0;
const tx=new Proxy({}, {get:(_target,model)=>({count:async options=>{calls.push({model,operation:'count',options});return 0},aggregate:async options=>{calls.push({model,operation:'aggregate',options});return {_sum:{amount:null,minutes:null,correct:null,total:null},_count:{_all:0}}}})});
const {getMobileReport}=load('lib/mobile-report.ts',{'@/lib/mobile-report-policy':policy,'@/lib/prisma':{prisma:{$transaction:async(fn,options)=>{txCount++;eq(options.isolationLevel,'RepeatableRead');if(fail)throw new Error('private error');return fn(tx);}}}});
let auth={role:'CENTRAL_ADMIN',grants:['NGO'],active:true,loggedIn:true};
const {GET}=load('app/api/admin/mobile/v1/summary/route.ts',{'next/server':{NextResponse:{json:(value,options)=>Response.json(value,options)}},'@/lib/auth/api-permissions':{checkApiPermission:async(roles,grant)=>!auth.loggedIn?{authorized:false,status:401,message:'Unauthorized'}:auth.active&&roles.includes(auth.role)&&(!grant||auth.role==='SUPER_ADMIN'||auth.grants.includes(grant))?{authorized:true,organizationId:org}:{authorized:false,status:403,message:'Access denied'}},'@/lib/mobile-report-policy':policy,'@/lib/mobile-report':{getMobileReport}});
const request=query=>GET(new Request('http://localhost/api/admin/mobile/v1/summary?'+query));
const ngoModels=['ngoProject','ngoParticipant','ngoActivity','ngoParticipation','ngoLedgerEntry'];
const scoped=value=>{if(!value||typeof value!=='object')return false;return Object.entries(value).some(([k,v])=>(k==='organizationId'&&v===org)||scoped(v));};
let r=await request('view=ngo&from=2026-12-01&to=2026-12-02');eq(r.status,200);eq(r.headers.get('cache-control'),'private, no-store, max-age=0');let b=await r.json();eq(b.version,1);eq(b.view,'ngo');eq(b.sections.map(s=>s.key),['ngo_current','ngo_delivery','ngo_ledger']);eq(calls.length,13);eq(calls.every(c=>ngoModels.includes(c.model)&&scoped(c.options.where)),true);eq(b.sections[1].metrics.find(m=>m.key==='activity_completion').value,null);
const before=txCount;for(const query of ['view=admin','view=ngo&organizationId=another','view=ngo&view=admin','view=ngo&format=bad']){r=await request(query);eq(r.status,query==='view=admin'?403:400);}eq(txCount,before);
auth.active=false;r=await request('view=ngo');eq(r.status,403);eq(txCount,before);auth.active=true;auth.loggedIn=false;r=await request('view=ngo');eq(r.status,401);eq(txCount,before);auth.loggedIn=true;auth.grants=['EDUCATION'];r=await request('view=ngo');eq(r.status,403);eq(txCount,before);
auth.role='SUPER_ADMIN';calls.length=0;r=await request('view=admin&from=2026-12-01&to=2026-12-02');eq(r.status,200);b=await r.json();eq(b.sections.length,7);eq(calls.length,29);eq(calls.every(c=>scoped(c.options.where)),true);eq(calls.some(c=>c.model==='sandboxCheckout'||c.model==='sandboxRefund'),false);eq(b.sections.find(s=>s.key==='education_learning').metrics.find(m=>m.key==='quiz_correct_rate').value,null);
r=await request('view=ngo&format=csv&from=2026-12-01&to=2026-12-02');eq(r.status,200);eq(r.headers.get('content-type'),'text/csv; charset=utf-8');eq((await r.text()).includes('education_'),false);
fail=true;r=await request('view=ngo');eq(r.status,503);eq((await r.text()).includes('private error'),false);
console.log(`${n} V14 mocked route/report contract assertions passed (no real DB, auth provider or browser).`);

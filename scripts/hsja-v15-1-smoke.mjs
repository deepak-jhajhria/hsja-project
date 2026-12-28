import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const require=createRequire(import.meta.url),dir=mkdtempSync(join(tmpdir(),'hsja-v151-'));
const typeRoots=join(dir,'empty-types');mkdirSync(typeRoots);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
try{
 let tsc;try{tsc=require.resolve('typescript/bin/tsc')}catch{tsc=process.env.HSJA_TEST_TSC_PATH;if(!tsc)throw new Error('Install TypeScript first.');}
 execFileSync(process.execPath,[tsc,'--target','ES2020','--module','commonjs','--strict','--skipLibCheck','--typeRoots',typeRoots,'--outDir',dir,'lib/admin-navigation.ts','lib/auth/admin-role-label.ts'],{stdio:'inherit'});
 const {adminGroups,visibleAdminGroups,activeAdminLink,searchAdminLinks}=require(join(dir,'admin-navigation.js'));
 const {centralAccessKind}=require(join(dir,'auth/admin-role-label.js'));
 const {adminActions,actionAllowed}=require(join(dir,'auth/action-grants.js'));
 const {canViewAdminPath}=require(join(dir,'auth/admin-read-policy.js'));
 const all=visibleAdminGroups(true,[]),ngo=visibleAdminGroups(false,['NGO']);
 const paths=g=>g.flatMap(x=>x.links.map(l=>l.href));
 eq(paths(all).length,new Set(paths(all)).size);eq(paths(all).length,paths(adminGroups).length);
 eq(paths(ngo).sort(),['/','/admin','/admin/ngo','/admin/ngo-mobile','/admin/ngo-programmes','/admin/impact-report'].sort());
 eq(ngo.every(g=>g.links.length>0),true);
 for(const p of paths(all)){eq(activeAdminLink(p,all)?.item.href,p);eq(activeAdminLink(p+'?tab=archive',all)?.item.href,p);eq(activeAdminLink(p+'#edit',all)?.item.href,p);}
 for(const [path,expected] of [['/admin/news/archived','/admin/news'],['/admin/pages/archived','/admin/pages'],['/admin/bank-payments/journal','/admin/bank-payments'],['/admin/ngo/receipt/123','/admin/ngo'],['/admin/ngo-programmes','/admin/ngo-programmes'],['/admin/accounts','/admin/accounts'],['/admin/account/email','/admin/account/email'],['/admin/','/admin'],['/admin/unknown',undefined],['/admin/ngo-other',undefined],['/adminish',undefined]])eq(activeAdminLink(path,all)?.item.href,expected);
 eq(activeAdminLink('/admin/payments',ngo),null);eq(activeAdminLink('/admin/ngo/receipt/123',ngo)?.group.id,'ngo');
 for(const grants of [[],['NGO'],['FINANCE'],['FINANCE','NGO'],['WEBSITE'],['STUDENTS'],['EDUCATION','STAFF'],adminActions]){
  const visible=visibleAdminGroups(false,grants);eq(paths(visible).sort(),paths(all).filter(p=>canViewAdminPath(p,false,grants)).sort());eq(visible.every(g=>g.links.length>0),true);
  for(const result of searchAdminLinks('admin',visible))eq(canViewAdminPath(result.item.href,false,grants),true);
 }
 eq(searchAdminLinks('  ',all),[]);eq(searchAdminLinks('unknown zzz',all),[]);eq(searchAdminLinks('Ngo projects',ngo)[0]?.item.href,'/admin/ngo');eq(searchAdminLinks('UPI',all)[0]?.item.href,'/admin/bank-payments');eq(searchAdminLinks('UPI',ngo),[]);eq(searchAdminLinks('CENTRAL NGO-only',all)[0]?.item.href,'/admin/roles');eq(searchAdminLinks('permissions',ngo),[]);
 for(const [grants,kind] of [[null,'FULL'],[['NGO'],'NGO_ONLY'],[[], 'NONE'],[['FINANCE','NGO'],'CUSTOM'],[[...adminActions].reverse(),'FULL'],[['NGO','NGO'],'INVALID'],[['UNKNOWN'],'INVALID'],['NGO','INVALID'],[undefined,'INVALID']])eq(centralAccessKind(grants),kind);
 for(const action of adminActions)eq(actionAllowed('CENTRAL_ADMIN',['NGO'],action),action==='NGO');
 console.log(`${n} V15.1 navigation and role-label assertions passed (offline; no DB or browser).`);
}finally{rmSync(dir,{recursive:true,force:true});}

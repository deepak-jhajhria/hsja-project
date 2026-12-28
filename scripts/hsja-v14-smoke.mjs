import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const require=createRequire(import.meta.url),dir=mkdtempSync(join(tmpdir(),'hsja-v14-'));
const typeRoots=join(dir,'empty-types');mkdirSync(typeRoots);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};const throws=fn=>{assert.throws(fn);n++};
try{
 let tsc;try{tsc=require.resolve('typescript/bin/tsc')}catch{tsc=process.env.HSJA_TEST_TSC_PATH;if(!tsc)throw new Error('Install TypeScript first.');}
 execFileSync(process.execPath,[tsc,'--target','ES2020','--module','commonjs','--strict','--skipLibCheck','--typeRoots',typeRoots,'--outDir',dir,'lib/mobile-report-policy.ts','lib/auth/admin-read-policy.ts'],{stdio:'inherit'});
 const {reportPeriod,reportBounds,parseReportQuery,ratioPercent,reportCsv,mobileRequirements,countMetric,percentMetric,moneyMetric}=require(join(dir,'mobile-report-policy.js'));
 const {canViewAdminPath}=require(join(dir,'auth/admin-read-policy.js'));
 const {actionAllowed}=require(join(dir,'auth/action-grants.js'));
 const today='2026-12-25',period={from:'2026-12-01',to:today,days:25};
 eq(reportPeriod(undefined,undefined,today),period);
 eq(reportPeriod(today,today,today),{from:today,to:today,days:1});
 eq(reportPeriod('2025-12-25',today,today)?.days,366);
 eq(reportPeriod('2025-12-24',today,today),null);
 eq(reportPeriod('2028-02-29','2028-03-01','2028-03-01')?.days,2);
 for(const [a,b] of [[undefined,today],[today,undefined],[null,null],['',today],[today,''],['2026-02-29',today],['2026-12-26','2026-12-26'],['2026-12-26',today],['2026-12-2',today],['2026-12-00',today],['2026-12-01','2026-12-32'],[[],today],[today,[]],['2026-12-01T00:00:00Z',today],[1,today]])eq(reportPeriod(a,b,today),null);
 eq(reportPeriod(undefined,undefined,'bad'),null);
 const bounds=reportBounds(period);eq(bounds.day.gte.toISOString(),'2026-12-01T00:00:00.000Z');eq(bounds.day.lt.toISOString(),'2026-12-26T00:00:00.000Z');eq(bounds.instant.gte.toISOString(),'2026-11-30T18:30:00.000Z');eq(bounds.instant.lt.toISOString(),'2026-12-25T18:30:00.000Z');
 const parse=s=>parseReportQuery(new URLSearchParams(s),today);
 eq(parse('view=admin'),{view:'admin',format:'json',period});eq(parse('view=ngo&format=csv'),{view:'ngo',format:'csv',period});
 eq(parse('view=ngo&from=2026-12-25&to=2026-12-25')?.period.days,1);
 for(const s of ['', 'view=', 'view=all','view=ADMIN','view=ngo&view=admin','view=ngo&format=csv&format=json','view=ngo&organizationId=abc','view=ngo&studentId=x','view=ngo&from=2026-12-01','view=ngo&from=2026-12-01&from=2026-12-02&to=2026-12-25','view=ngo&format=xml','view=admin&from=2026-12-01&to=2026-12-26','view=ngo&format=','view=ngo&to=2026-12-25','view=ngo&from=&to='])eq(parse(s),null);
 for(const [a,b,v] of [[0,0,null],[0,2,0],[1,3,33.3],[2,3,66.7],[1,1,100],[2,1,null],[-1,1,null],[1,-1,null],[NaN,1,null],[1,Infinity,null],[0.5,1,null],[1,1.5,null],[Number.MAX_SAFE_INTEGER+1,Number.MAX_SAFE_INTEGER+1,null]])eq(ratioPercent(a,b),v);
 for(let i=1;i<=30;i++)eq(ratioPercent(i,100),i);
 eq(mobileRequirements('admin'),{roles:['SUPER_ADMIN']});eq(mobileRequirements('ngo'),{roles:['SUPER_ADMIN','CENTRAL_ADMIN'],action:'NGO'});
 const allowed=(view,role,grants)=>{const p=mobileRequirements(view);return p.roles.includes(role)&&(!p.action||actionAllowed(role,grants,p.action));};
 for(const [role,grants,admin,ngo] of [['SUPER_ADMIN',[],true,true],['CENTRAL_ADMIN',['NGO'],false,true],['CENTRAL_ADMIN',['EDUCATION'],false,false],['CENTRAL_ADMIN',['FINANCE'],false,false],['CENTRAL_ADMIN',['FINANCE','NGO'],false,true],['CENTRAL_ADMIN',[],false,false],['CENTRAL_ADMIN',null,false,true],['CENTRAL_ADMIN',['NGO','NGO'],false,false],['CENTRAL_ADMIN','NGO',false,false],['STAFF',['NGO'],false,false],['TEACHER',['NGO'],false,false],['BRANCH_ADMIN',['NGO'],false,false],['STUDENT',['NGO'],false,false]]){eq(allowed('admin',role,grants),admin);eq(allowed('ngo',role,grants),ngo);}
 eq(canViewAdminPath('/admin/mobile',true,[]),true);eq(canViewAdminPath('/admin/mobile',false,['NGO']),false);eq(canViewAdminPath('/admin/ngo-mobile',false,['NGO']),true);eq(canViewAdminPath('/admin/ngo-mobile',false,['EDUCATION']),false);eq(canViewAdminPath('/admin/ngo-mobile',false,[]),false);eq(canViewAdminPath('/admin/finance',false,['NGO']),false);eq(canViewAdminPath('/admin/branch-budgets',false,['NGO']),false);
 const report={version:1,view:'ngo',period,generatedAt:'2026-12-25T01:00:00.000Z',sections:[{key:'ngo_delivery',title:'not exported',basis:'period',metrics:[countMetric('activities','Activities',2),percentMetric('rate','Rate',null),moneyMetric('donations','Donation','123456789012.34')]}]};
 const header='view,from,to,section,basis,metric,value,unit\r\n';
 eq(reportCsv(report),header+'ngo,2026-12-01,2026-12-25,ngo_delivery,period,activities,2,count\r\nngo,2026-12-01,2026-12-25,ngo_delivery,period,rate,,percent\r\nngo,2026-12-01,2026-12-25,ngo_delivery,period,donations,123456789012.34,INR\r\n');
 eq(reportCsv({...report,sections:[]}),header);
 for(const value of ['=SUM(A1:A2)','+1','-1','1,000','1\n2','1e9','NaN','text'])throws(()=>reportCsv({...report,sections:[{...report.sections[0],metrics:[moneyMetric('donations','Bad',value)]}]}));
 throws(()=>reportCsv({...report,sections:[{...report.sections[0],key:'=bad'}]}));throws(()=>reportCsv({...report,sections:[{...report.sections[0],metrics:[countMetric('bad,code','Bad',0)]}]}));
 console.log(`${n} V14 mobile reporting helper assertions passed (no DB, browser or native app integration).`);
}finally{rmSync(dir,{recursive:true,force:true});}

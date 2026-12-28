import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const require=createRequire(import.meta.url),dir=mkdtempSync(join(tmpdir(),'hsja-v13-'));
const typeRoots=join(dir,'empty-types');mkdirSync(typeRoots);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
try{
 let tsc;try{tsc=require.resolve('typescript/bin/tsc')}catch{tsc=process.env.HSJA_TEST_TSC_PATH;if(!tsc)throw new Error('Install TypeScript first.');}
 execFileSync(process.execPath,[tsc,'--target','ES2020','--module','commonjs','--strict','--skipLibCheck','--typeRoots',typeRoots,'--outDir',dir,'lib/automation-policy.ts','lib/communication-policy.ts','lib/auth/admin-read-policy.ts'],{stdio:'inherit'});
 const {readAutomation,automationDefaults,indiaPeriod,remainingFee,automationEnabled,deliveryStatus,feeNotice}=require(join(dir,'automation-policy.js'));
 const {complianceSummary}=require(join(dir,'communication-policy.js'));
 const {canViewAdminPath}=require(join(dir,'auth/admin-read-policy.js'));
 const id='12345678-1234-1234-1234-123456789abc';
 for(const x of [null,undefined,[],{},'bad',0,{fee:true,compliance:true},{fee:true,compliance:true,ownerId:'bad'},{fee:'true',compliance:true,ownerId:id},{fee:true,ownerId:id}])eq(readAutomation(x),automationDefaults);
 for(const fee of [true,false])for(const compliance of [true,false])eq(readAutomation({fee,compliance,ownerId:id,ignored:42}),{fee,compliance,ownerId:id});
 for(const flag of [undefined,'false','TRUE','1','true'])for(const org of [undefined,'bad',id,'12345678-1234-1234-1234-123456789abd'])eq(automationEnabled(flag,org,id),flag==='true'&&org===id);
 eq(indiaPeriod(new Date('2026-12-27T18:29:59Z')),{day:'2026-12-27',week:'2026-12-21'});
 eq(indiaPeriod(new Date('2026-12-27T18:30:00Z')),{day:'2026-12-28',week:'2026-12-28'});
 eq(indiaPeriod(new Date('2026-12-31T18:30:00Z')),{day:'2027-01-01',week:'2026-12-28'});
 eq(indiaPeriod(new Date('2027-01-03T18:30:00Z')),{day:'2027-01-04',week:'2027-01-04'});
 for(let i=0;i<40;i++){const fee=10000+i*17,paid=i*103,refund=i*3;const format=x=>(x/100).toFixed(2);eq(remainingFee(format(fee),[{amount:format(paid),refunds:[format(refund)]}]),BigInt(fee-paid+refund));}
 eq(remainingFee('100.00',[]),10000n);eq(remainingFee('100.00',[{amount:'120.00',refunds:[]}]),0n);eq(remainingFee('100.00',[{amount:'100.00',refunds:['20.00','5.00']}]),2500n);eq(remainingFee('100.00',[{amount:'40.00',refunds:[]},{amount:'60.00',refunds:[]}]),0n);
 eq(deliveryStatus('test',false),'ACCEPTED');eq(deliveryStatus(null,true),'FAILED');eq(deliveryStatus(null,false),'UNKNOWN');
 eq(feeNotice.body.includes('not a payment demand or an overdue notice'),true);
 const date=s=>new Date(s+'T00:00:00Z');eq(complianceSummary([{status:'VERIFIED',validUntil:date('2026-12-24')},{status:'VERIFIED',validUntil:date('2026-12-25')},{status:'VERIFIED',validUntil:date('2027-01-24')},{status:'VERIFIED',validUntil:date('2027-01-25')},{status:'DRAFT',validUntil:date('2026-12-24')},{status:'VERIFIED',validUntil:null}],'2026-12-25'),{expired:1,due:2});
 eq(canViewAdminPath('/admin/automation',true,[]),true);eq(canViewAdminPath('/admin/automation',false,['COMMUNICATION','FINANCE','NGO']),false);eq(canViewAdminPath('/admin/automation',false,[]),false);
 console.log(`${n} V13 automation helper assertions passed (no DB, browser or provider integration).`);
}finally{rmSync(dir,{recursive:true,force:true});}

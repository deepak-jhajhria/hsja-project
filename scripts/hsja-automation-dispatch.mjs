// Invoke from a trusted external scheduler. Never include the bearer secret in the URL or logs.
const url=process.env.HSJA_AUTOMATION_SITE_URL;
const secret=process.env.HSJA_SCHEDULER_SECRET;
if(!url||!secret||secret.length<32||secret.length>512){console.error('Set HSJA_AUTOMATION_SITE_URL and a private scheduler secret.');process.exit(1);}
try{
 const site=new URL(url);
 if(site.username||site.password||site.search||site.hash||site.pathname!=='/'||!(site.protocol==='https:'||(site.protocol==='http:'&&['localhost','127.0.0.1'].includes(site.hostname))))throw new Error('Invalid site');
 const response=await fetch(new URL('/api/system/automation',site),{method:'POST',headers:{authorization:`Bearer ${secret}`},redirect:'error',signal:AbortSignal.timeout(60000)});
 if(!response.ok){console.error(`Automation request not confirmed (HTTP ${response.status}). Review admin history; no automatic retry.`);process.exitCode=1;}
 else{const result=await response.json();console.log(JSON.stringify({runId:result.runId,status:result.status,feeCount:result.feeCount,complianceStatus:result.complianceStatus}));if(result.status!=='COMPLETED')process.exitCode=1;}
}catch{console.error('Automation request not confirmed. Check configuration and admin history; no automatic retry.');process.exitCode=1;}

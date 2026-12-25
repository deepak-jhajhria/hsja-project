// One-time local OAuth helper for HSJA V9. No database or live payment access.
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
const prefix = 'HSJA_ZOHO_SANDBOX_';
const get = (key) => process.env[prefix + key]?.trim();
const client = get('CLIENT_ID'), secret = get('CLIENT_SECRET'), account = get('ACCOUNT_ID'), redirect = get('REDIRECT_URI');
if (get('ENABLED') !== 'true' || !client || !secret || !/^\d{5,30}$/.test(account || '') || redirect !== 'http://localhost:3000/') {
  console.error('Check sandbox .env configuration and exact registered redirect URI: http://localhost:3000/');
  process.exit(1);
}
try { readFileSync('.env', 'utf8'); } catch { console.error('Run from the project root containing .env.'); process.exit(1); }
const state = randomBytes(32).toString('hex');
const auth = new URL('https://accounts.zoho.in/oauth/v2/org/auth');
auth.search = new URLSearchParams({scope: ['payments.CREATE','payments.READ','payments.UPDATE','refunds.CREATE','refunds.READ'].map(s => 'ZohoPaySandbox.'+s).join(','), client_id:client, soid:'zohopaysandbox.'+account, state, response_type:'code', redirect_uri:redirect, access_type:'offline'}).toString();
let busy = false;
const send = (res, status, msg) => { res.writeHead(status, {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}); res.end(msg); };
const server = createServer(async (req,res) => {
  if (req.headers.host !== 'localhost:3000') {send(res,403,'Localhost only'); return;}
  const u = new URL(req.url, redirect);
  if (req.method !== 'GET' || u.pathname !== '/' || u.searchParams.get('state') !== state || !u.searchParams.get('code') || busy) {send(res,400,'No valid pending authorization.');return;}
  busy = true;
  try {
    const result = await fetch('https://accounts.zoho.in/oauth/v2/token', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:new URLSearchParams({code:u.searchParams.get('code'),client_id:client,client_secret:secret,redirect_uri:redirect,grant_type:'authorization_code'}), redirect:'error',signal:AbortSignal.timeout(20000)});
    const data = await result.json();
    if (!result.ok || ![data.access_token,data.refresh_token].every(v => typeof v==='string' && /^[A-Za-z0-9._-]+$/.test(v))) throw new Error('Token exchange did not return both tokens');
    let env = readFileSync('.env','utf8');
    for (const [key,value] of Object.entries({ACCESS_TOKEN:data.access_token,REFRESH_TOKEN:data.refresh_token})) {
      const full=prefix+key;
      env=env.replace(new RegExp('^\\s*(?:export[ \\t]+)?'+full+'[ \\t]*=[^\\r\\n]*\\r?\\n?', 'gm'),'');
      env=env.trimEnd()+'\n'+full+'='+value+'\n';
    }
    const tmp='.env.zoho-'+randomBytes(8).toString('hex')+'.tmp';
    try {writeFileSync(tmp,env,{mode:0o600,flag:'wx'});renameSync(tmp,'.env');} finally {try{unlinkSync(tmp);}catch{}}
    send(res,200,'HSJA Sandbox OAuth successful. Tokens saved locally. Close this tab.');
    console.log('SUCCESS: Sandbox access and refresh tokens saved in .env.');
  } catch { send(res,500,'Token exchange or local save failed. Check terminal and retry with a fresh authorization.');console.error('FAILED: Check client credentials, redirect URI, OAuth scopes and .env write permission. No tokens printed.');process.exitCode=1; }
  finally {server.close();clearTimeout(timeout);}
});
server.on('error',()=>{console.error('Cannot start localhost:3000. Stop Next.js dev server first.');process.exitCode=1;clearTimeout(timeout);});
const timeout=setTimeout(()=>{console.error('Authorization timed out. Run script again.');server.close();process.exitCode=1;}, 300000);
server.listen(3000,'localhost',()=>{console.log('Open this URL in your own browser and grant access ONLY to the HSJA sandbox account:\n'+auth.href+'\n\nWaiting for local callback...');});

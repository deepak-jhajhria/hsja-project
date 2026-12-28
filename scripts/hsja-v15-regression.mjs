// Offline regression suite; no real database, provider or browser access.
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
const scripts=[...Array.from({length:13},(_,i)=>`scripts/hsja-v${i+3}-smoke.mjs`),'scripts/hsja-v14-route-smoke.mjs','scripts/hsja-v15-route-smoke.mjs','scripts/hsja-v15-3-recruitment-smoke.mjs','scripts/hsja-v15-5-recruitment-smoke.mjs'];
for(const script of scripts){
  if(!existsSync(script)){console.error(`Missing required test: ${script}`);process.exit(1);}
  const result=spawnSync(process.execPath,['--experimental-strip-types',script],{stdio:'inherit'});
  if(result.error||result.status!==0){console.error(`Regression stopped: ${script}`);process.exit(1);}
}
console.log(`${scripts.length} regression scripts passed. No real DB, browser, provider or hosting integration.`);

// Offline configuration check. Never sends a request or prints any environment value.
import {deploymentFindings} from '../lib/deployment-policy.ts';
const target=process.argv[2];
if (!['staging','public'].includes(target) || process.argv.length!==3) {
  console.error('Usage: node --env-file=.env --experimental-strip-types scripts/hsja-v15-preflight.mjs staging|public');
  process.exit(2);
}
const findings=deploymentFindings(process.env,target);
for(const f of findings) console.log(`${f.level.toUpperCase()} [${f.code}] ${f.message}`);
const errors=findings.filter(f=>f.level==='error').length;
console.log(`${target}: ${errors} configuration errors; ${findings.length-errors} warnings. No DB/provider requests made.`);
console.log('Passing is not a deployment approval. See docs/HSJA-V15-DEPLOYMENT.md.');
if(errors)process.exitCode=1;

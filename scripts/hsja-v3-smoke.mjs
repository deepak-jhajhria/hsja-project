// Pure-function regression checks; does not access Neon or need application dependencies.
// Node 22: node --experimental-strip-types scripts/hsja-v3-smoke.mjs
import assert from 'node:assert/strict';
import {portalRoutes,portalForRole} from '../lib/auth/portal-routes.ts';
import {csv,csvCell} from '../lib/csv.ts';
assert.equal(portalRoutes.length,5);
assert.equal(new Set(portalRoutes.map(p=>p.login)).size,5);
assert.equal(portalForRole('ADMIN')?.home,'/admin');
assert.equal(portalForRole('STUDENT')?.home,'/student');
assert.equal(portalForRole('TEACHER')?.home,'/teacher');
assert.equal(portalForRole('STAFF')?.home,'/staff');
assert.equal(portalForRole('BRANCH_ADMIN')?.home,'/branch');
assert.equal(portalForRole('UNKNOWN'),undefined);
assert.equal(csvCell('hello, world'),'"hello, world"');
assert.equal(csvCell('"quoted"'),'"""quoted"""');
assert.equal(csvCell('=1+1'),'"\'=1+1"');
assert.equal(csvCell('  +1'),'"\'  +1"');
assert.equal(csvCell(null),'""');
assert.equal(csv([['x','y'],['a','b']]),'"x","y"\r\n"a","b"');
console.log('PASS: 14 portal-route and CSV helper assertions. No database or browser testing.');

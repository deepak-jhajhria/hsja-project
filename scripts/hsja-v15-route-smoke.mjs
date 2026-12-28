// Mocked metadata/config contracts. Does not run Next.js or query a real database.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {dirname} from 'node:path';
import {readFileSync} from 'node:fs';
import * as policy from '../lib/deployment-policy.ts';
import * as brand from '../lib/brand-seo.ts';
const require=createRequire(import.meta.url);
let ts;try{ts=require('typescript')}catch{const path=process.env.HSJA_TEST_TSC_PATH;if(!path)throw new Error('Install TypeScript first.');ts=require(dirname(path)+'/../lib/typescript.js');}
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
function load(file,dependencies){const code=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;const mod={exports:{}};new Function('require','module','exports',code)(key=>{if(!(key in dependencies))throw new Error('Unexpected import '+key);return dependencies[key]},mod,mod.exports);return mod.exports;}
const robots=load('app/robots.ts',{'@/lib/deployment-policy':policy}).default;
const reserved=load('lib/reserved-slugs.ts',{});
let calls=0;const when=new Date('2026-12-25T00:00:00Z');const publicOrg='11111111-2222-4333-8444-555555555555';
const prisma={news:{findMany:async q=>{calls++;eq(q.where,{isPublished:true,isArchived:false});return [{slug:'approved-news',updatedAt:when},{slug:'../admin',updatedAt:when}]}},websitePage:{findMany:async q=>{calls++;eq(q.where,{isPublished:true,isArchived:false});return [{slug:'valid-page',updatedAt:when},{slug:'ADMIN',updatedAt:when},{slug:'../admin',updatedAt:when}]}},course:{findMany:async q=>{calls++;eq(q.where,{status:'ACTIVE'});return [{code:'BASIC 1',updatedAt:when}]}},workspaceRecord:{findMany:async q=>{calls++;eq(q.where,{organizationId:publicOrg,kind:'JOB',status:'PUBLISHED',branchId:null,batchId:null});return [{id:'11111111-2222-4333-8444-555555555555',updatedAt:when}]}}};
const sitemap=load('app/sitemap.ts',{'@/lib/deployment-policy':policy,'@/lib/reserved-slugs':reserved,'@/lib/brand-seo':brand,'@/lib/prisma':{prisma},'@/lib/public-organization':{getPublicOrganizationId:async()=>publicOrg},'@/lib/hindi-pages':{hindiPages:{about:{}}}}).default;
const config=load('next.config.ts',{'./lib/deployment-policy':policy}).default;
const old={site:process.env.NEXT_PUBLIC_SITE_URL,flag:process.env.HSJA_PUBLIC_INDEXING_ENABLED};
try{
 process.env.NEXT_PUBLIC_SITE_URL='https://hsjahisar.org.in/';delete process.env.HSJA_PUBLIC_INDEXING_ENABLED;
 eq(robots(),{rules:{userAgent:'*',disallow:'/'}});eq(await sitemap(),[]);eq(calls,0);
 let headers=await config.headers();eq(headers[0].headers.find(x=>x.key==='X-Robots-Tag')?.value,'noindex, nofollow');
 for(const root of policy.privateRouteRoots){const rule=headers.find(x=>x.source===`/${root}/:path*`);eq(rule.headers.find(x=>x.key==='Cache-Control')?.value,'private, no-store, max-age=0');eq(rule.headers.find(x=>x.key==='X-Robots-Tag')?.value,'noindex, nofollow');}
 process.env.HSJA_PUBLIC_INDEXING_ENABLED='true';
 eq(robots().sitemap,'https://hsjahisar.org.in/sitemap.xml');eq(robots().rules.disallow.includes('/admin'),true);eq(robots().rules.disallow.includes('/verify'),true);
 const urls=(await sitemap()).map(x=>x.url);eq(calls,4);eq(urls.includes('https://hsjahisar.org.in/news/approved-news'),true);eq(urls.includes('https://hsjahisar.org.in/valid-page'),true);eq(urls.includes('https://hsjahisar.org.in/courses/BASIC%201'),true);eq(urls.includes('https://hsjahisar.org.in/career/opportunities/11111111-2222-4333-8444-555555555555'),true);eq(urls.includes('https://hsjahisar.org.in/hi/about'),true);eq(urls.includes('https://hsjahisar.org.in/career/apply'),true);eq(urls.some(x=>x.includes('/../')||x.endsWith('/ADMIN')),false);eq(urls.every(x=>x.startsWith('https://hsjahisar.org.in/')),true);eq(new Set(urls).size,urls.length);
 headers=await config.headers();eq(headers[0].headers.some(x=>x.key==='X-Robots-Tag'),false);eq(headers.find(x=>x.source==='/admin/:path*').headers.some(x=>x.key==='X-Robots-Tag'),true);
 process.env.NEXT_PUBLIC_SITE_URL='http://localhost:3000';eq(await sitemap(),[]);eq(robots().rules.disallow,'/');eq(calls,4);
}finally{for(const [k,v] of [['NEXT_PUBLIC_SITE_URL',old.site],['HSJA_PUBLIC_INDEXING_ENABLED',old.flag]]){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
console.log(`${n} V15 mocked metadata/header assertions passed (no real Next.js server or DB).`);

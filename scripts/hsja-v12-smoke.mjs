import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const require=createRequire(import.meta.url);
const dir=mkdtempSync(join(tmpdir(),'hsja-v12-'));
const typeRoots=join(dir,'empty-types');mkdirSync(typeRoots);
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
try{
 execFileSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--target','ES2020','--module','commonjs','--strict','--skipLibCheck','--typeRoots',typeRoots,'--outDir',dir,'lib/editorial-policy.ts','lib/auth/admin-read-policy.ts'],{stdio:'inherit'});
 const {editorialKeys,editorialPath,languageAlternates,validateEditorialCopy,readEditorial,changeEditorial}=require(join(dir,'editorial-policy.js'));
 const {englishEditorialDefaults}=require(join(dir,'editorial-defaults.js'));
 const {canViewAdminPath}=require(join(dir,'auth/admin-read-policy.js'));
 eq(editorialKeys.length,37);eq(new Set(editorialKeys).size,37);eq(editorialKeys.includes("career"),true);
 for(const key of editorialKeys){eq(typeof editorialPath(key),'string');eq(editorialPath(key).startsWith('/'),true)}
 for(const copy of Object.values(englishEditorialDefaults))eq(validateEditorialCopy(copy),copy);
 for(const key of ['__proto__','constructor','admin','api','hi-admin','/about','../../about','']){eq(editorialPath(key),null);eq(changeEditorial({},key,0,'save',{}),null)}
 eq(editorialPath('home'),'/');eq(editorialPath('hi-home'),'/hi');eq(languageAlternates('hi-about'),{'en-IN':'/about','hi-IN':'/hi/about'});eq(languageAlternates('home'),{'en-IN':'/','hi-IN':'/hi'});eq(languageAlternates('donate'),{'en-IN':'/donate','hi-IN':'/hi/donate'});
 const copy={title:'Updated public heading',body:'Verified draft text for review.',seoTitle:'HSJA heading',seoDescription:'Verified description for search.'};
 eq(validateEditorialCopy({...copy,title:'  Updated public heading  '}),copy);
 for(const patch of [{title:'a'},{title:'<script>'},{title:'a\nb'},{body:'x'.repeat(2001)},{body:'bad\u0000text'},{seoTitle:'x'.repeat(101)},{seoDescription:'x'.repeat(321)},{seoDescription:'bad\nline'},{seoTitle:1},{body:null}])eq(validateEditorialCopy({...copy,...patch}),null);
 eq(validateEditorialCopy({...copy,title:'हमारा उद्देश्य',body:'यह समीक्षा के लिए हिंदी पाठ है।'} )?.title,'हमारा उद्देश्य');
 eq(readEditorial(null),{});eq(readEditorial([]),{});eq(readEditorial({home:{revision:0,published:copy}}),{});eq(readEditorial({admin:{revision:1,published:copy}}),{});eq(readEditorial({home:{revision:1,published:{...copy,title:'<script>'}}}),{home:{revision:1}});
 const draft=changeEditorial(null,'home',0,'save',copy);eq(draft,{home:{revision:1,draft:copy}});eq(draft.home.published,undefined);
 eq(changeEditorial(draft,'home',0,'publish'),null);eq(changeEditorial(draft,'home',1,'restore'),null);
 const published=changeEditorial(draft,'home',1,'publish',{...copy,title:'Unreviewed injection'});eq(published,{home:{revision:2,published:copy}});eq(draft.home.draft,copy);
 const second={...copy,title:'Second revision'};const revised=changeEditorial(published,'home',2,'save',second);eq(revised.home.published,copy);eq(revised.home.draft,second);
 const discarded=changeEditorial(revised,'home',3,'discard');eq(discarded,{home:{revision:4,published:copy}});
 const restored=changeEditorial(revised,'home',3,'restore');eq(restored,{home:{revision:4,draft:second}});eq(changeEditorial(restored,'home',3,'publish'),null);
 eq(changeEditorial(restored,'home',4,'publish')?.home.published,second);
 eq(changeEditorial(published,'home',2,'publish'),null);eq(changeEditorial(published,'home',2,'discard'),null);eq(changeEditorial({},'home',0,'bogus'),null);
 eq(changeEditorial({},'home',-1,'save',copy),null);eq(changeEditorial({},'home',Number.MAX_SAFE_INTEGER,'save',copy),null);
 const independent=changeEditorial(revised,'hi-home',0,'save',copy);eq(independent.home,revised.home);eq(independent['hi-home'].draft,copy);
 eq(canViewAdminPath('/admin/editorial',false,['WEBSITE']),true);eq(canViewAdminPath('/admin/editorial',false,['NGO']),false);eq(canViewAdminPath('/admin/editorial',false,[]),false);eq(canViewAdminPath('/admin/editorial',true,[]),true);
 console.log(`${n} V12 editorial helper assertions passed (no DB or browser integration).`);
}finally{rmSync(dir,{recursive:true,force:true})}

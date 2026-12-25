import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as brand from '../lib/brand-seo.ts';
import {indexingEnabled,deploymentFindings} from '../lib/deployment-policy.ts';
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};
for(const host of ['https://hsjahisar.org.in','https://hsjahisar.org.in/','https://www.hsjahisar.org.in','https://staging.hsjahisar.org.in','https://hsjahisar.org.in.evil.test','http://hsjahisar.org.in','https://hsjahisar.org.in/path','https://example.org',undefined])for(const flag of [undefined,'false','true'])eq(indexingEnabled({NEXT_PUBLIC_SITE_URL:host,HSJA_PUBLIC_INDEXING_ENABLED:flag}),flag==='true'&&['https://hsjahisar.org.in','https://hsjahisar.org.in/'].includes(host));
const graph=brand.brandGraph(brand.brandOrigin);eq(graph['@graph'][0].name,brand.legalBrandName);eq(graph['@graph'][1].name,'HSJA');eq(graph['@graph'][1].publisher['@id'],graph['@graph'][0]['@id']);eq(graph['@graph'][0].logo.url,brand.brandOrigin+brand.brandIcon);eq(brand.brandGraph('https://example.org'),null);eq(brand.brandGraph('http://localhost:3000'),null);
const hostile={x:'</script><script>alert(1)</script>&'};eq(brand.safeJsonLd(hostile).includes('<'),false);eq(JSON.parse(brand.safeJsonLd(hostile)),hostile);
for(const s of ['','.', '..','a/b','a\\b','\u0000','\u007f','\ud800'])eq(brand.publicSegment(s),null);
for(const s of ['basic','BASIC 1','हिंदी','x?y','a#b'])eq(brand.publicSegment(s),encodeURIComponent(s));
for(const s of [undefined,'','abc','bad <script>','a b c d e f','a'.repeat(201)])eq(brand.googleVerification(s),undefined);
eq(brand.googleVerification('Abc123-xyz_456'),'Abc123-xyz_456');eq(brand.brandHomeTitle(brand.brandTitle),brand.brandTitle);eq(brand.brandHomeTitle('Community welfare'),'HSJA | Community welfare');eq(brand.seoWarnings('Short','tiny'),['Short title','Short description']);eq(brand.seoWarnings('x'.repeat(66),'x'.repeat(171)),['Review long title','Review long description']);eq(brand.seoWarnings(brand.brandTitle,brand.brandDescription),[]);
eq(deploymentFindings({NEXT_PUBLIC_SITE_URL:'https://example.org'},'public').some(f=>f.code==='BRAND_ORIGIN'),true);eq(deploymentFindings({NEXT_PUBLIC_SITE_URL:brand.brandOrigin},'public').some(f=>f.code==='BRAND_ORIGIN'),false);
for(const path of Object.keys(brand.staticSeo)){eq(readFileSync(`app/(website)${path}/page.tsx`,'utf8').includes(`staticPageMetadata("${path}")`),true);eq(brand.staticSeo[path].description.length>50,true);}
const admin=readFileSync('app/admin/seo/page.tsx','utf8');eq(admin.includes('requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE")'),true);eq(admin.includes('permission.organizationId'),true);eq(admin.includes('store[key]?.published??editorialBaseline'),true);eq(admin.includes('HSJA_GOOGLE_SITE_VERIFICATION'),true);
eq(readFileSync('app/(website)/page.tsx','utf8').includes('safeJsonLd(graph)'),true);eq(readFileSync('app/layout.tsx','utf8').includes('verification:{google}'),true);eq(readFileSync('lib/auth/admin-read-policy.ts','utf8').includes('"seo": ["WEBSITE"]'),true);eq(readFileSync('app/globals.css','utf8').includes('/* Hide admin sidebar scrollbar */'),true);
for(const route of ['news/[slug]','courses/[code]','[slug]'])eq(readFileSync(`app/(website)/${route}/page.tsx`,'utf8').includes('<SeoBreadcrumb'),true);
const breadcrumb=readFileSync('components/website/seo-breadcrumb.tsx','utf8');eq(breadcrumb.includes('BreadcrumbList'),true);eq(breadcrumb.includes('safeJsonLd(graph)'),true);eq(breadcrumb.includes('indexingEnabled(process.env)'),true);
console.log(`${n} V15.2 brand SEO assertions passed (offline; no Google, DB or browser integration).`);

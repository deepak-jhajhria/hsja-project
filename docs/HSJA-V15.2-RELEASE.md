# HSJA V15.2 — Brand SEO and public website refinement

Based on the uploaded V15.1, including the user's sidebar scrollbar CSS. No new dependencies, models, migrations, payments or database writes.

## Changes
- Official brand: HSJA / HSJA HINDWAN SEVA JYOTI ASSOCIATION. Correct default public spelling to Seva. Existing published CMS overrides and database records are deliberately not changed. Review them in Editorial Centre.
- Default homepage title: HSJA – Hindwan Seva Jyoti Association | Official Website. Published editorial titles remain authoritative, with HSJA prepended if absent. Site name HSJA, site mark from the existing PWA asset, updated favicon, default social image.
- Homepage WebSite and Organization JSON-LD only when official-origin indexing is enabled. No unverified address, contact, awards, tax deductions, social links or impact claims added. The existing site mark is not asserted to be the registered legal logo; replace it with the approved logo if required before launch.
- Canonical metadata and social previews for five additional static public routes (courses, news, gallery, admission, events), and dynamic news, course and custom pages. Visible breadcrumbs and safe JSON-LD on news, course and custom page details. Noindex for missing metadata records, admission application form and invalid Hindi page. Existing language alternatives remain intact. Existing course schema URL now uses approved origin.
- Sitemap excludes invalid course path segments. Existing published-only query rules and private noindex/no-store preserved. Event and career detail SEO and full image-alt review remain for future work.
- Admin > Website CMS > SEO centre (`/admin/seo`): WEBSITE grant required, organisation-scoped published metadata/defaults, warnings for title/description lengths and duplicate editorial titles, configured origin/indexing/Google tag status, editorial edit links. Not a Google ranking/indexing API or complete site crawler. Five fixed metadata entries are code-managed; other existing content editor workflows remain unchanged.
- Light public homepage responsive refinements. All 13 homepage sections and their existing CMS management retained. Green & Gold website and Blue & White admin theme preserved. Not a full visual redesign or complete bilingual translation.

## Local test
Back up current project, extract separately, copy the private dev `.env`. No new env variable required locally; keep indexing disabled. Run `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status` (33 migrations), `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`.

```
node --experimental-strip-types scripts/hsja-v15-2-smoke.mjs
node scripts/hsja-v15-1-smoke.mjs
node scripts/hsja-v15-1-role-route-smoke.mjs
node --experimental-strip-types scripts/hsja-v15-regression.mjs
npm run dev
```

Open `/admin/seo` as Super Admin or WEBSITE-granted Central Admin. NGO-only access must be denied. Open homepage, static pages, published course/news/custom detail and Hindi pages, verify title and canonical via View Source. `robots.txt` should disallow `/` and sitemap be empty locally. Test private draft vs publication, mobile layout and old admin menu. Existing public assets should load. No real Google/DB/browser test was performed in the release environment.

## Launch — only after actual hosting, approval and content review
The V15 gate is now narrower: the public deployment preflight rejects other HTTPS origins and indexing requires exactly the normalized `https://hsjahisar.org.in` plus the explicit true flag. Old deployment tests were updated to cover the narrowed policy. Host the apex domain as primary, redirect HTTP and www aliases permanently to the apex at hosting/DNS-provider edge. Do not change the local dev `.env` to pass these checks. DNS verification and domain binding are separate actions and have not been performed.

Production env (example; not for staging/local):

```
NEXT_PUBLIC_SITE_URL=https://hsjahisar.org.in
HSJA_PUBLIC_INDEXING_ENABLED=false
```

Prefer a Search Console Domain property and verify via the exact DNS TXT value Google provides. Alternatively for a URL-prefix property, use its HTML tag method and set `HSJA_GOOGLE_SITE_VERIFICATION` to only the content token, not the full tag. The metadata tag is supported; this does not prove ownership. Rebuild after configuration changes. Keep staging protected by authentication, never just robots.txt. After the approved public release, switch `HSJA_PUBLIC_INDEXING_ENABLED=true`, rebuild, verify HTTPS and actual response headers, view source, robots and sitemap, submit `https://hsjahisar.org.in/sitemap.xml`, inspect homepage and request indexing. See V15 deployment runbook and its V15.2 update.

Useful official references: https://developers.google.com/search/docs/appearance/site-names ; https://developers.google.com/search/docs/appearance/structured-data/organization ; https://developers.google.com/search/help/crawling-index-faq ; https://search.google.com/search-console ; https://validator.schema.org/ . Ranking, indexing and sitelinks are not guaranteed. No paid service, fake backlinks, keyword stuffing or false listings.

## Release verification
86 V15.2 offline assertions; 285 V15.1 navigation assertions; 42 mocked role-route assertions; all 15 V3–V15 regression scripts passed (V15 policy expanded by 5 cases). Strict type check on brand/deployment policy passed. Full dependency install failed ENOTCACHED (eslint); full Next build, lint, Prisma CLI, actual browser, Google and deployed headers pending local/host verification. Existing migrations and schema unchanged. The ZIP excludes local .neon, backup package files, build cache, node_modules and private .env files.

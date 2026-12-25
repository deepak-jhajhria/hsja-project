# HSJA V12 — Editorial workflow and website controls

Baseline: the user-uploaded V11 source, including the corrected finance page. No existing auth, finance, payment, ledger, legal or operational logic was modified. Live collections are not activated by this release.

## Installation (development database only)
1. Back up source and database. Extract into a clean folder and copy the private working `.env` locally. Never upload that file.
2. Run `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`.
3. Review the additive SQL migration `20261225211500_website_editorial`. Confirm the database is development and backed up. Apply `npx prisma migrate deploy`, then `npx prisma generate` and `npx prisma migrate status`. All 32 migrations should be applied. The bundled generated Prisma client is the inherited V11 client and MUST be regenerated before building.
4. Run `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, `node scripts/hsja-v12-smoke.mjs` and `npm run dev`.
5. Sign in as Super Admin (or Central Admin with WEBSITE delegation), open `/admin/editorial`.

## Editorial centre
- 16 English and 10 Hindi page variants: main heading, introduction, SEO/social title and description. Existing page-specific blocks and forms remain separate.
- Choose a page, edit and save private draft. Preview the saved text and approximate search/social snippet. Explicitly confirm publication of the exact saved revision. Discard a draft or restore previous source independently. A concurrent/stale revision is rejected. There is no historical version archive; restore means remove the override, not recover an arbitrary prior revision.
- Public rendering reads published copy only for the configured public organisation; defaults/legacy Hindi override and published workspace homepage hero are retained as fallback. V12 overrides take priority over the legacy Hindi and workspace homepage text for the hero only. Existing hero image remains managed via workspace/media. Changing a legacy editor may not change the visible intro until the V12 override is removed.
- Admin GET/POST `/api/admin/editorial` is organisation scoped and WEBSITE-grant protected. Mutations use a serializable transaction and audit log. No public draft endpoint. No arbitrary HTML, JS, file upload or arbitrary URL input. This is not independent two-person publishing approval; authorised website editors can publish their own reviewed draft.
- Home layout: up/down, hide/show controls for the 13 optional sections, save using existing API. Header/footer, media, published events, FAQ, news and custom page editing retain existing controls. Donation enquiry page now also supports published website sections; donation restrictions remain.
- Language link on public header connects matching Hindi and English pages when available; otherwise links to Hindi intro or English home. This is not automatic translation or complete bilingual coverage. Canonical and reciprocal language alternates added to editorial pages; published SEO text populates metadata. Search results may differ from preview. Existing public sitemap remains in place.
- No donor/participant private records are made public. Use published workspace sections/events for approved public project descriptions; direct NGO project-to-public publishing is not introduced. No new claims of legal/tax eligibility, active projects, impact or fee schedules are supplied.

## Database
60 models unchanged, 32 migration SQL files. Only new schema field: nullable `Organization.websiteEditorial` JSONB. No backfill, drop, or destructive SQL. Existing 31 migration files byte-identical. No new dependencies or env variables.

## Local acceptance checklist
- Sign in with existing roles; an account without WEBSITE grant cannot read or mutate editorial data. Check `/admin/editorial` API unauthenticated and with unauthorised user.
- Select `/about`, save a harmless temporary draft on development. Open public page in separate browser: original heading and metadata remain. Publish saved draft, verify heading and SEO in page source. Restore, verify old content returns. Discard test drafts. Repeat Hindi and homepage; make sure legacy override/image returns. Open two admin tabs, save different edits, stale publish must be rejected.
- Confirm English/Hindi links match, check mobile/desktop navigation, reorder/hide/show optional home blocks, then restore original order. Verify contact, donation, news, admission forms and protected notices remain.
- Verify website admin APIs and public site target the same organisation. Confirm audit records. Test SEO metadata, canonical/alternate links, sitemap, noindex policy and actual browser behaviour before deployment.
- Re-test V11 accounting workflow, role logins, payment sandbox and V10 features. No actual money or live refund.

## Verification in authoring environment
131 V12 pure helper assertions (including standalone strict TypeScript policy compilation), 524 prior helper assertions, 424 non-generated app/project TS/TSX files parsed with zero syntax diagnostics. ZIP integrity and migration preservation checked. Offline npm installation failed with ENOTCACHED for ESLint; no full Prisma CLI, semantic application typecheck, lint, Next production build, migration deployment, DB/API/browser integration or independent security audit could be run here. Run all locally. Generated client is inherited; regenerate. `.neon`, `.env*`, build/cache and dependency directories excluded from release ZIP. V11 finance page kept byte-identical.

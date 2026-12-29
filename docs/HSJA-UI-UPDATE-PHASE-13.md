# HSJA Multilingual Website Expansion — Phase 13

## Objective
Expand the Hindi public information website while preserving the English website as the source for dynamic lists, operational forms and detailed live records. Keep the language switch, editorial CMS, canonical metadata and language alternatives in sync with the Hindi page inventory.

## Phase 13 implementation
Added ten Hindi information pages:
- Courses
- Admission
- Events and activities
- News and announcements
- Gallery
- Frequently asked questions
- Our work
- Computer training
- Join HSJA
- Domestic donation enquiries

The previous ten Hindi pages remain available: About, Mission, Objectives, Initiatives, Education, Career, Volunteer, Collaboration, Transparency and Contact. The Hindi page inventory now contains 20 entries.

Shared behavior:
- The Hindi homepage automatically lists every page from the shared Hindi content inventory.
- The shared `/hi/[slug]` page renders the new translated content and optional translated action links.
- Each Hindi page links to its matching English page; English form/action destinations carry `hrefLang="en"`.
- The public header localises primary desktop/mobile navigation and accessible menu labels on Hindi pages; the language switch recognises the expanded set and selects the corresponding English/Hindi path.
- The editorial CMS key inventory and Hindi default-copy fallback are derived from the same Hindi page registry.
- The existing editorial metadata resolver supplies canonical paths and `en-IN` / `hi-IN` language alternates for the expanded page set.

Safety and accuracy boundaries:
- Published course/event/news/gallery data and operational application/contact forms remain on their existing English routes. The Hindi information pages link to those routes instead of duplicating dynamic or transactional logic.
- Admission copy explicitly says an enquiry does not confirm admission.
- Donation copy says online collection is unavailable, warns against sending money or bank details through the enquiry form, avoids promising tax benefits, and retains the foreign-source restriction.
- Join copy does not promise employment, appointment or volunteer placement.
- Proposed learning and programme areas are not represented as confirmed active courses or activities.

## CI and local verification
New files/commands:
- `scripts/hsja-phase13-multilingual-smoke.mjs`
- `npm run test:phase13`
- New `Phase 13 multilingual smoke tests` step in `.github/workflows/ui-quality.yml`

The test covers page inventory, route existence, Hindi editorial fallbacks, CMS key registration, canonical language alternates, translated navigation/action links and safety wording. It is an offline source/content-policy test, not a professional translation review or rendered browser test.

## Remaining acceptance
- [ ] Native Hindi speaker reviews wording, spelling, register and readability.
- [ ] Review recruitment, donation, privacy and admission terminology against approved notices/policies before publication.
- [ ] Verify all 20 routes, language switching and metadata in a rendered browser.
- [ ] Confirm the deployed Hindi editorial overrides are reviewed and published by an authorised editor.
- [ ] Review mixed-language dynamic content and original document links on mobile and desktop.

## Data and deployment safety
- No Prisma schema or migration, production data, API contract, role policy, payment provider or hosting setting was changed.
- No production deployment or public indexing switch was changed.
- Existing Vercel preview quota and protected-preview limitations remain separate release dependencies.
- Phase 13 is source-complete only after its CI run passes; browser and translation acceptance remain outstanding.

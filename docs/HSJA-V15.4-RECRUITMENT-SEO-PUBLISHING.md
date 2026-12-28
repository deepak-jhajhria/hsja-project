> **Current implementation:** V15.5 adds Admin-controlled application/interview dates, 18–50 age enforcement and the no-cost Resend email queue. See `docs/HSJA-V15.5-RELEASE.md`. Its no-cost setup supersedes the Twilio/WhatsApp provider instructions in step 11 below.

# HSJA V15.4 — Recruitment, Aadhaar privacy, SEO and publishing runbook

## What this update changes

- Publishes a crawlable HSJA recruitment landing page at `/career` with the five advertised post categories and 500 total posts: Volunteer (400), Supervisor (70), Block Coordinator (20), District Coordinator (8), Project Manager (2).
- Adds English and Hindi career landing content, recruitment FAQs, canonical metadata, local Hisar/Haryana search phrases, CollectionPage/ItemList structured data and sitemap priority for `/career` and `/career/apply`.
- Adds `Jobs & Recruitment`, `Apply Online` and `Track application` links to the default navigation/footer.
- Keeps the Career resources empty state text `No published updates at present.` when no career resources have been published.
- Makes the masked Aadhaar copy the only mandatory uploaded recruitment document. It must be PDF/JPG/PNG and no larger than 100 KB. The first eight Aadhaar digits must be hidden.
- Makes photo, education certificate scans, additional supporting files and resume uploads optional; each uploaded file is limited to 100 KB.
- Keeps education details mandatory in the application: qualification, institution, board/university, original certificate number, examination roll number, issue date, passing year and marks/grade. Candidates must bring the original certificates to interview.
- Requires a 12-digit Aadhaar number for candidate-level duplicate prevention. The server stores only a keyed HMAC fingerprint in `jobSubmissionKey`; the Aadhaar number is not saved in `PublicApplication`, application JSON, admin list, or PDF. There is no UIDAI verification or OTP call.
- Requires the candidate to confirm that the uploaded Aadhaar copy is masked and matches the entered number. The server validates the confirmation and file size/type, but cannot reliably inspect the image/PDF to prove the first eight digits are hidden; staff must reject an unmasked copy if one is uploaded.
- The candidate PDF is available once the masked Aadhaar file upload has succeeded. Photo and education scans are not prerequisites for the PDF.
- Admin applications show whether the masked Aadhaar copy has been uploaded. Admins can download the private file and must check the original Aadhaar and education certificates in person.

## Important publishing boundary

The public career page can display the recruitment notice after this code is deployed. The live application form still needs five organisation-wide `JOB` records with status `PUBLISHED`, because the application API checks the selected five record IDs against the database. The code does not silently create or publish database records. Follow the manual steps below.

The supplied recruitment poster states 70% women reservation and eligibility from Class 8 pass to graduate. The public page labels these as details stated in the supplied advertisement and directs applicants to the final approved notice for post-specific eligibility and reservation terms. Before publishing, HSJA management must verify the final category-wise reservation policy, age limits, duties, remuneration, application dates, interview process, and any other legal/service conditions. Do not invent missing terms.

## Manual steps — deploy and activate

1. Back up the production database and confirm the current production branch/commit.
2. Deploy this updated project to the existing production hosting project. Do not deploy to a different domain or create a second production site.
3. In hosting environment variables, verify:
   - `NEXT_PUBLIC_SITE_URL=https://hsjahisar.org.in`
   - `HSJA_PUBLIC_INDEXING_ENABLED=true` only on production after public content approval.
   - `HSJA_JOB_APPLICATIONS_ENABLED=true` only when the five vacancy records and the final advertisement have been approved.
   - `HSJA_RECRUITMENT_PUBLIC_APPROVED=true` only after management has signed off the public recruitment notice, Aadhaar handling, a published privacy notice and retention schedule, and operational readiness. On the canonical production domain the application route remains closed until this flag is true. The public preflight also allows the recruitment flag only when this separate approval flag is true.
   - `HSJA_RECRUITMENT_DEDUP_SECRET` is a random secret of at least 32 characters and is identical across all production instances. Never paste it into chat or commit it to Git.
   - `HSJA_PUBLIC_ORGANIZATION_ID` points to the HSJA production organisation.
4. Sign in as an authorised Super Admin or Central Admin and open **Content & operations workspace** (`/admin/workspace`).
5. Set Module to **Verified opportunities**. Create five separate records. For every record:
   - Status: `PUBLISHED`
   - Branch: organisation-wide / blank
   - Batch: blank / all in scope
   - Date: only enter an approved publication date; otherwise leave blank
   - Image URL: optional; use only an approved HSJA recruitment image
6. Create these five records, with titles exactly as shown:

   | Title | Body must include |
   |---|---|
   | `Volunteer — 400 Posts` | `Number of posts: 400. HSJA recruitment in Hisar, Haryana. Interview-based selection only; no written examination. The supplied advertisement states eligibility from Class 8 pass to graduate; check the final approved notice for role-specific eligibility and conditions. One application with five different preferences: https://hsjahisar.org.in/career/apply. Upload only a masked Aadhaar copy (first eight digits hidden), maximum 100 KB. Photo and education scans are optional. Bring printed application PDF, original Aadhaar and original educational certificates to interview. The supplied poster states 70% women reservation; refer to the final approved HSJA notice for category-wise terms.` |
   | `Supervisor — 70 Posts` | Use the same approved wording, changing the count to 70 and role to Supervisor. |
   | `Block Coordinator — 20 Posts` | Use the same approved wording, changing the count to 20 and role to Block Coordinator. |
   | `District Coordinator — 8 Posts` | Use the same approved wording, changing the count to 8 and role to District Coordinator. |
   | `Project Manager — 2 Posts` | Use the same approved wording, changing the count to 2 and role to Project Manager. |

7. After each record is saved, click **New record** and create the next role. Confirm that all five records show `PUBLISHED` in the Records list.
8. Open `/career/apply` in a private/incognito browser. Confirm that five distinct preferences appear. If the page says applications will open after five options are published, check the five records' organisation-wide scope and `PUBLISHED` status, then verify `HSJA_JOB_APPLICATIONS_ENABLED=true`.
9. Submit one controlled test application using a test Aadhaar number only in a non-production/staging environment. Confirm duplicate submission is blocked by the keyed Aadhaar fingerprint, the raw Aadhaar number does not appear in the database/PDF/admin screen, the masked Aadhaar upload is limited to 100 KB, optional files can be omitted, and the PDF downloads after the Aadhaar upload succeeds. Never use a real candidate Aadhaar number for a test.
10. In `/admin/applications?kind=JOB`, confirm the test application is visible, the masked Aadhaar status is shown, the file download works, and call/WhatsApp/email contact actions work with test data. Confirm that stage changes are blocked until the masked Aadhaar upload exists. In `/admin/interviews`, confirm applicants without the Aadhaar upload are excluded from the ready-to-schedule list and the API rejects manually pasted references for them. Delete test records only through the approved data-retention process.
11. In `/admin/interviews`, test bulk interview scheduling and notification delivery only in a staging environment with test recipients. The interview call text must instruct candidates to bring the printed application PDF, original Aadhaar card and original educational certificates. The WhatsApp template must retain variables 1–4 for candidate name, registration number, interview date/time and venue, and its static copy must mention the printed PDF, original Aadhaar card and original education certificates. Production WhatsApp/SMS/email should be enabled only after provider templates, sender identities, consent wording, costs and delivery logs are reviewed.

## Ready-to-paste body template for the five vacancy records

Replace `[POST TITLE]` and `[POST COUNT]` for each record:

> HSJA recruitment in Hisar, Haryana — [POST TITLE]. Number of advertised posts: [POST COUNT]. Selection is interview-based only; there is no written examination. The supplied HSJA advertisement states educational eligibility from Class 8 pass to graduate level. The final approved notice controls post-specific eligibility, age, duties, remuneration, reservation and application conditions. Candidates submit one online application and select five different post preferences at https://hsjahisar.org.in/career/apply. A masked Aadhaar copy with the first eight digits hidden is the only mandatory upload and must be no larger than 100 KB. Photograph, education certificate scans and additional supporting files are optional. Enter original education certificate number, examination roll number and issue date accurately. Bring the printed application PDF, original Aadhaar card and original educational certificates to the interview. The supplied poster states 70% women reservation; check the final approved HSJA notice for applicable category-wise terms.

## Manual SEO steps — Google Search Console

1. Confirm the production site is live at `https://hsjahisar.org.in` and HTTPS works.
2. Open `https://hsjahisar.org.in/robots.txt`. It must allow `/`, disallow private areas such as `/admin`, `/student`, `/teacher`, `/staff`, `/branch`, `/api`, `/auth` and `/application-status`, and list `https://hsjahisar.org.in/sitemap.xml`. It must not contain a site-wide `Disallow: /`.
3. Open `https://hsjahisar.org.in/sitemap.xml`. Confirm HTTP 200, XML content type and that `/career`, `/career/apply`, `/hi/career` and the five published `/career/opportunities/{id}` URLs are present. The five opportunity URLs appear only after the five database records are published.
4. In Google Search Console, select the verified `hsjahisar.org.in` property. Open **Sitemaps**, submit `sitemap.xml`, and check that its status becomes **Success**. If Search Console still says `Couldn't fetch`, use the live sitemap URL in a private browser and inspect the reported fetch details before resubmitting.
5. In **URL inspection**, inspect these public URLs separately:
   - `https://hsjahisar.org.in/career`
   - `https://hsjahisar.org.in/career/apply`
   - `https://hsjahisar.org.in/hi/career`
   - Each published opportunity URL
6. Select **Test live URL**. Confirm Google can crawl the page and that the rendered HTML contains the title, description, canonical URL and main vacancy text. Then select **Request indexing** for `/career` and each approved opportunity page.
7. Do not request indexing for `/application-status`, `/admin`, `/api`, candidate PDFs or private uploaded-document URLs.
8. Re-run PageSpeed Insights for both mobile and desktop after deployment. Review Core Web Vitals, image sizes, accessibility and any newly reported issues.
9. In the website header/footer settings (`/admin/website-settings`), if a saved navigation overrides defaults, change the old `Career Awareness` label to `Jobs & Recruitment` and add `Apply Online` linking to `/career/apply` and `Track application` linking to `/application-status`.
10. Before enabling the public approval flag, publish a complete privacy policy at `/privacy-policy` that identifies the data controller/contact, explains the Aadhaar-number hash and masked-copy processing, authorised access, processors, retention/deletion schedule, grievance contact and candidate rights. Have Indian counsel/UIDAI compliance reviewed; the current placeholder policy page is not sufficient for recruitment launch.
11. Keep HSJA's name, Hisar/Haryana location and official website URL consistent across approved public profiles and organisation listings. If HSJA has a verified Google Business Profile, add the recruitment page as a website/update link; do not create duplicate or misleading listings.

## What the search engine can and cannot do

- The sitemap, crawl directives, canonical URLs, visible local content and structured data make the recruitment pages discoverable and understandable to search engines.
- Indexing and ranking are controlled by Google. A request for indexing is not a guarantee of indexing, a rich result, or first position for searches such as “jobs in Hisar”. Track impressions, clicks, queries and indexed URLs in Search Console over time.
- Keep the recruitment page updated when applications close, vacancy counts change, or the approved notice is amended. Remove or mark expired opportunities promptly so expired vacancies are not presented as open.

## Validation commands

Run in the project root after installing dependencies:

```bash
npm ci
npx prisma validate
npx prisma generate
npm run test:recruitment
npm run test:v15-regression
npm run lint
npm run build
```

The automated recruitment and regression scripts are offline helper/source tests. They do not replace live database, browser, hosting, Aadhaar privacy, or SMS/WhatsApp/email provider tests. No new Prisma schema migration is required for this V15.4 change.

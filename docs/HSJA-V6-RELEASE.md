# HSJA Version 6 — programme delivery, finance and communication

## Baseline and safety
Uses the user-uploaded V5 source package (24 previous migrations, verified build and user-marked functional checklist). No existing migration changed. No dependency changes. Do not deploy to production without approval, backup and a tested development migration. No real people, financial entries or organisational claims seeded. Preserve existing Neon Auth and SSL configuration. Generated client is excluded because it must be regenerated for the new schema; machine-local `.neon`, backups and TS build cache are excluded too.

## Implemented in V6 (code, not runtime-verified)
- `/admin/ngo-programmes`: organisation-private project activities/milestones, dates, outcomes, volunteer/beneficiary participation and hours/minutes, grant/CSR funding records and utilisation. Project budget reporting shows actual posted expenses versus budget; no invented budgets or automatic public impact statistics. Grants are funding registers, not separate bank transactions. Super Admin controls grant records. Grant-linked expense approval cannot exceed recorded funds received; ordinary project budget is a reporting threshold, not a spending block.
- `/admin/ngo`: new expense entries become PENDING; a **different Super Admin** must approve or reject with a reason. Existing POSTED rows unchanged. For a single-Super-Admin setup, use a Central Admin to submit an expense and Super Admin to review it. Do not create unnecessary Super Admin accounts. This records actual expenditures subject to review, not payment execution. Donations retain existing posted workflow. CSV includes project, branch, grant, review note/date. Posted donations have private printable acknowledgement (no tax benefit claim, no statutory receipt). Voided donations no longer have an accessible acknowledgement.
- `/volunteer`: optional formal volunteer application via existing public application API, private reference/token, review in `/admin/applications`, explicit registration of approved volunteer in the existing private participant register. Enable `HSJA_VOLUNTEER_APPLICATIONS_ENABLED=true` only after consent and retention process approved. Existing enquiry remains open independently. Do not treat application approval as confirmed assignment. Participation recorded under programme activities.
- `/admin/reminders`: queue, cancel and process up to 50 due optional in-app student reminders; dates interpreted as IST, active organisation and membership scope verified when dispatched, opted-out or inactive users skipped, history and audit. Student preference in `/student/notifications`. **Manual dispatch only**, no background scheduler, email, SMS or WhatsApp. Existing essential operational notices preserved.
- `/admin/branding`: Super Admin can choose a published organisation-owned media asset as header/footer logo; default icon when missing/archived. Palette, favicon and typography unchanged. `/hi` is an initial Hindi introduction, additional sections editable through Website Content Blocks target `hi`; footer links to it and navigation editor can add it. Not full site or portal localisation.
- `/admin/branch-access`, `/branch/batches`: opt-in delegation for upcoming batch name, dates and capacity. Active admissions prevent date changes; capacity cannot be less than active admission count. Course, branch, code, lifecycle, student registration and financial settlement remain central.
- Existing role logins, education, CMS, media, admissions, payments/refunds, quiz, QR and PWA preserved. New forms use existing responsive classes. No external provider credentials introduced.

## Migration
`20261224190000_ngo_finance_communications`: 4 new models (`NgoActivity`, `NgoParticipation`, `NgoGrant`, `ScheduledNotice`); additive columns for review, grant allocation, volunteer links, optional reminders, logo and batch delegation. Existing check constraints on ledger status and application kind/target are deliberately replaced to allow new states/types, within a single SQL transaction. Lookup of original constraints is strict and aborts if unexpected. Existing records should remain valid; actual database execution still pending. Do not modify already-applied migrations or reset the database.

## Local development verification
1. Backup source and database/confirm Development branch. Copy existing `.env` privately; retain `sslmode=verify-full` and correct site URL.
2. `npm ci` (generates Prisma client); `npx prisma validate`; `npx prisma migrate status` (25 local migrations, new one pending if V5 fully applied).
3. Review SQL; `npx prisma migrate deploy` on Development only; `npx prisma generate`; `npx prisma migrate status`.
4. `npm run lint`; `npm run build`; `npm audit`; `npm audit --omit=dev`; `npm run dev` or `npm run start` after build.
5. Verify regression of all five login roles, admission/payment/refund flows, quiz/curriculum, documents, QR, media and website.
6. New tests: submit expense as Central Admin; confirm self-review denied, approve/reject as another Super Admin, check totals and audit; check wrong-organisation and cross-project grant allocations rejected, grant balance and over-allocation rejection; void posted donation and confirm acknowledgement unavailable; compare CSV; create activity with invalid dates and completed without outcome (reject); record consented volunteer/beneficiary participation, reject outside-scope participant and invalid minutes; volunteer submission, private tracking, review, register once; schedule future reminder, verify early dispatch no effect, due dispatch once, opt-out and inactive recipient skip, cancellation; choose/restore/ archive published logo; verify Hindi page and managed sections; branch batch edit disabled by default, enable permission, verify wrong branch, running batch, low capacity and date-change-with-admissions restrictions. Test mobile and desktop screen sizes and printable output. Check pending expense audit and grant totals with concurrent requests.

## Verification performed in authoring environment
326 TypeScript/TSX source files parsed with TypeScript parser, no syntax errors. 79 pure helper assertions (V3 14, V4 20, V5 21, V6 24) passed with Node 22 type stripping. Package manifests and all previous migrations compared byte-for-byte. This does not establish semantic TypeScript, Prisma validation, database execution, ESLint, build, browser or security integration success. Offline dependency install fails with ENOTCACHED. No live database connection or production change was attempted.

## 43-phase status (code availability; V6 integration testing remains pending)
| # | Phase | Status / gap |
|---:|---|---|
|1|Technical stabilisation|V5 build/audit verified by user; V6 retest|
|2|Security, roles & permissions|Partial; scoped delegation, not universal granular permissions|
|3|Organisation management|Basic settings and logo available|
|4|Branch management|Partial; upcoming batch edit added, central student registration|
|5|Course management|Existing|
|6|Batch management|Existing + scoped editing|
|7|Admission management|Existing, formal application review|
|8|Student management|Existing|
|9|Fees, payments & refunds|Existing; online gateway absent|
|10|Centralised design system|Partial; common theme retained|
|11|Public website|Partial; NGO design, Hindi intro, logo|
|12|Enquiry management|Existing|
|13|Admin dashboard|Existing plus new links|
|14|Student portal|Existing plus reminder preference|
|15|News & CMS|Partial; fixed components still code-defined|
|16|Reports & analytics|Existing plus budget and grant utilisation|
|17|Audit logs & technical improvements|Partial; new mutations logged|
|18|SEO, performance & responsive testing|Integration and browser testing pending|
|19|Final project testing|Pending|
|20|Production deployment|Pending|
|21|Teacher portal|Existing|
|22|Staff portal|Partial|
|23|Attendance & timetable|Existing manual/QR, advanced scheduling partial|
|24|Events & gallery|Existing|
|25|Notifications|Partial; optional in-app reminders/manual dispatch|
|26|Advanced enquiries & documents|Existing; scanning/retention policies pending|
|27|Career & recruitment|Existing application and resume workflow|
|28|Volunteer management|Application/register/activity participation added; integration pending|
|29|Donor management|Ledger and printable acknowledgement; no tax receipt|
|30|NGO project management|Activities/milestones and budget tracking added|
|31|Beneficiary & impact|Participation added; aggregate impact evaluation partial|
|32|Expenses & financial expansion|Expense review and utilisation; not full accounting|
|33|Collaboration, CSR & grants|Funding records and utilisation; advanced agreement/report workflows partial|
|34|Advanced LMS|Subjects, lessons, assignments and MCQ; more exam types pending|
|35|Online payments|Not implemented; provider, approvals, sandbox and webhook testing needed|
|36|Digital certificates|Existing gated issuance and verification|
|37|Digital student ID|Existing QR verification|
|38|QR attendance|Existing supervised check-in|
|39|Multilingual website|Partial Hindi intro; full translation absent|
|40|Mobile application|Partial PWA; native app absent|
|41|Automation|Manual scheduled queue; cron/email/SMS/WhatsApp not implemented|
|42|Advanced analytics|Partial|
|43|System scaling|Partial; load testing, storage, monitoring and recovery pending|

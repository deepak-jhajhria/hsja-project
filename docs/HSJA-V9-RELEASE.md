# HSJA V9 — legal, finance verification, accounts and timetable

Baseline: latest user-supplied V8 archive, not a rebuild. The user marked all 14 V8 functional checklist entries as working. No live database, DNS, Neon Auth, Resend, bank or Zoho changes were made during development. Existing dependencies and lockfile unchanged. All previous 28 SQL migration files are byte-identical. Branch registration and signup page OTP fixes unchanged; the portal-login display name has been corrected without modifying the authentication logic.

## Legal identity and compliance
- Correct display defaults to `HSJA HINDWAN SEVA JYOTI ASSOCIATION`, the registered name in the supplied incorporation documents. No existing database record is silently overwritten. Super Admin can explicitly confirm the registeredName at `/admin/legal` after matching the organisation to the certificate. Review editable CMS text and historical certificate/receipt snapshots separately; do not alter historical records indiscriminately.
- `/admin/legal`: private document register, draft → reviewed/verified → optional publication of non-sensitive metadata → archive. Registration/order number, authority, issued date, validity and optional private PDF (1 MiB max, up to 100 records). PDF required before verification. No public PDF endpoints. Public allowlist: incorporation, Section 8 licence, Darpan, e-Anudaan, Section 332 and Section 354 only. Tax orders require expiry date; expiry suppresses public display and admin UI flags expiry within 30 days. Admin verification is manual, not government validation. No automatic renewal emails or statutory deadlines inferred.
- Form 104 is an application, not a Form 106 approval. Both Form 106 orders reported by user but PDFs not supplied. No seeded approval numbers, validity, documents, tax deduction receipt or FCRA permission. No sensitive file copies bundled. Use only the actual issued orders and check conditions with CA/CS. Do not paste personal identifiers into public fields.
- `/transparency`: only approved current metadata is displayed. Existing site CMS remains intact.
- Private PDF checks are header/size only, not malware scanning; trusted files only, private downloads as attachments; establish retention, antivirus and backup policy before large-scale use. Draft corrections require archiving and registering a corrected record; archive keeps file for audit. Store only documents needed.

## Direct bank UPI — disabled by default
- `/student/bank-payment`: scoped fee claim form and status history. No payment details or submission enabled without explicit organisation-bound configuration. Generates QR locally from configured VPA, no external QR service, no amount in QR. Student must verify payee in bank app, pay outstanding fees, and submit real reference/amount/date. A submitted claim never reduces fee balance.
- `/admin/bank-payments`: finance-authorised reviewer verifies actual credit against official statement; independent from submitter. Exact reference/amount and credit date check, current admission balance, same student/branch/org checks, serializable transaction. Reject separately. Match an existing completed UPI payment only when same admission, amount, credit date and reference; settle matching pending UPI or create completed fee payment once. Verified references and linked payment IDs unique, no fake receipts. Legacy payment and settlement APIs check conventional 12–24 alphanumeric UPI/bank-transfer references for duplicates. Existing legacy free-text references and off-platform deposits still require manual review. Date-only statement credit is recorded at IST day start; not exact transaction time. No API to transfer money or initiate refunds. Existing refund and settlement workflows preserved.
- `/admin/bank-payments/journal`: month-based CSV, balanced suggested posting (debit Bank / credit Student fee clearing) per verified credit. Not a full accounting ledger, bank statement import or reconciliation. Existing matched payments may already be in books; deduplicate by payment ID; review with accountant. No automatic income classification or tax treatment.
- User reported no organisation bank account yet. Keep disabled. After bank account, commencement compliance, merchant UPI ownership and authorised bank statement process are confirmed, configure privately:
```
HSJA_DIRECT_UPI_ENABLED=false
HSJA_DIRECT_UPI_ORGANIZATION_ID=
HSJA_DIRECT_UPI_VPA=
HSJA_DIRECT_UPI_PAYEE_NAME="HSJA HINDWAN SEVA JYOTI ASSOCIATION"
```
No actual VPA or account details are shipped. Config checks exact legal name and organisation ID, not ownership of the bank account; bank verification remains essential. Do not enable for test payments using an individual's VPA. Use isolated development DB and test data. Public online donations (including any foreign contributions) remain disabled; existing manual donation acknowledgement unchanged and not a statutory tax deduction receipt.

## Zoho Payments
Separate sandbox-only diagnostic `scripts/zoho-sandbox.mjs` (create and retrieve simulated session, no HSJA DB access). See `HSJA-V9-ZOHO-SANDBOX.md`. Disabled by default, no provider requests executed, no checkout or webhook route, no live fees or donations. Merchant category approval, KYC, bank settlement, API/checkout and signed webhook implementation and tests remain required. Do not use live credentials in sandbox script.

## Accounts and education
- `/admin/accounts`: audited local HSJA suspension/reactivation for ACTIVE/SUSPENDED non-organisation-admin users belonging exclusively to the current organisation. Self, organisation administrators, cross-organisation users, unscoped users and INACTIVE accounts excluded. Does not delete Neon account, reset password, revoke Neon sessions, or delete data. Existing authenticated routes must continue to enforce HSJA active status. Test all portal access and APIs after suspension/reactivation; no claim of universal token revocation.
- `/admin/timetable`: 1–12 weekly occurrences with all-or-nothing conflict checks and deterministic request IDs, same branch case-insensitive exact room-name overlap check when room specified, existing batch and teacher overlap rules. Date/time and assignment validation across series. Individual cancel unchanged. Not a room inventory or a whole-series cancellation UI.

## Migration and tests
`20261225110000_legal_bank_verification` adds LegalRecord and BankPaymentClaim plus indexes, references and check constraints; no old schema drop or seed. 29 total migrations, 52 models. Review migration and back up development database before applying. Do not apply to production without approval.

```
npm ci
npx prisma generate
npx prisma validate
npx prisma migrate status
# only after development DB confirmation, backup and SQL review:
npx prisma migrate deploy
npx prisma generate
npx prisma migrate status
npm run lint
npm run build
npm audit
npm audit --omit=dev
node --experimental-strip-types scripts/hsja-v9-smoke.mjs
npm run dev
```

Source parser: 389 TS/TSX files, zero syntax diagnostics (not semantic type-check). All previous helper scripts run: 237 assertions, including two additional V8 assertions from new navigation mappings; V9: 83 assertions. Sandbox script syntax check and disabled path passed; no real provider call. `npm ci --offline` failed ENOTCACHED (eslint package metadata), so Prisma validate/generate, semantic TypeScript, ESLint, full Next build, database integration, browser, QR payment and provider tests are NOT verified here. Generated Prisma client excluded from archive, regenerated by postinstall. No secret env files, local Neon metadata or build cache included.

## Local acceptance checklist
1. Back up existing DB and source; verify migrations and all existing six roles/OTP/email change.
2. Legal records: draft, private PDF download (other roles denied), invalid/expired order, public metadata publish/unpublish/archiving. Only actual orders, test dummy records private. Check PAN/TAN and PDFs never appear in public output.
3. Account suspend/reactivate test user only; test both existing authenticated sessions and fresh sign-in; confirm super/central admin/self/other org denied.
4. Timetable create one and weekly series, overlap of teacher/batch/room on any date rolls back entire series; verify each portal; repeat request and cancel one occurrence.
5. Direct UPI disabled by default (no VPA, API rejects). With controlled isolated test configuration and test data only, submit claim, ensure no fee credit prior to review; reject wrong reference/amount/date, same-user reviewer, other branch/organisation, double verification; verify balance, existing payment link, pending settlement, refund history, journal totals, audit. Do not send real money before bank/compliance approval.
6. Verify permissions of finance pages and export, non-admin denied. Check 320/375/430/768/1024/1366/1440/1920 viewport sizes.
7. Sandbox create/read only after obtaining actual sandbox credentials; never copy test transactions into live records.

## Remaining scope (not all 43 phases complete)
Full Zoho checkout, OAuth refresh and webhooks, approved public donation payments, refunds and settlement reconciliation; full double-entry accounting and bank imports; written exams/manual grading; remaining fixed CMS, multilingual forms and portals; password reset invitations and actual session revocation; email delivery webhooks, SMS/WhatsApp, external scheduler; native mobile app; full field-level authorisation, load/regression/browser tests, deployment/backup monitoring and external approvals. Full tax receipt functionality only after Form 106 orders and statutory reporting reviewed. No promise of tax-free payments or zero gateway charges.

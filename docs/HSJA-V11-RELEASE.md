# HSJA V11 — Finance & sandbox refund milestone

Baseline: user-supplied V10 with corrected Prisma schema, successful browser payment verification reported in conversation. This is an additive development release, **not** a production accounting or online collection certification. Preserve the current private `.env` separately. No credentials or original legal PDFs are bundled. Existing migrations and package manifests are unchanged.

## Installation (development only)

1. Back up the project and database; extract in a separate folder and copy the private `.env` locally. Do not commit it.
2. `npm ci` then `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`.
3. Review the new migration (`20261225201500_finance_journal_reconciliation`). Only after confirming the target is the intended development database and the backup exists, `npx prisma migrate deploy`, `npx prisma generate`, `npx prisma migrate status`. Expect 31 migrations; do not reset or db push.
4. `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`, `node --experimental-strip-types scripts/hsja-v11-smoke.mjs`.
5. `npm run dev`.

## Finance (`/admin/finance`)

Super Admin or Central Admin with both FINANCE and NGO grants. No records are seeded; an empty trial balance does not establish that the organisation has zero funds. The fixed 13-account chart and two-line journals use exact integer paise for arithmetic. Source drafts reference existing completed fees/refunds or posted NGO donation/expense records. They are unique by organisation and source; amount, date and classification are revalidated at approval. Verified UPI source drafts require BANK; cash fee records require CASH. Other liquidity classification is chosen by an accountant. Manual drafts must only represent independent evidence-backed opening balances/adjustments, never existing source records. Manual semantic duplicates cannot be detected solely by their reference. No actual bank account credentials are stored. There is no automatic recognition of grant income or restricted funds.

The maker cannot review the draft. A second authorised admin must approve or reject. Rejected drafts retain history and release their original source key; a new corrected draft can then be submitted. Posted journals cannot be edited or deleted through these routes. A single independently approved equal-and-opposite reversal is supported. Reversal does not alter the original operational fee/donation/refund record. If an operational source changes after posting (e.g. NGO entry voided), review and reconcile manually, and use a correcting reversal if appropriate. No automatic source synchronisation. Reversal of a reversal and period closing are not implemented.

Trial balance and indicative cumulative financial position/income-expenditure use posted records only, through the chosen date. Up to 20,000 entries; above that, no partial result is displayed. Monthly CSV export produces equal debit and credit lines, up to 10,000 posted journals. No statutory financial statements, audit assurance, GST/TDS calculation, accrual, depreciation, restricted fund accounting or year-end closing. CA must approve the chart and accounting treatment before production use.

## Bank statement evidence

One organisation account only. Prepare an official statement conversion, using exactly this header:

```csv
date,reference,credit,debit
2026-12-25,SAMPLE-ONLY-1234,100.00,0
```

The row is fictitious for isolated development testing; do not import in live accounts. Date YYYY-MM-DD, plain positive INR amount in exactly one side, a stable unique bank reference (4–80 letters/digits/._/-), no quoted cells or extra columns. Max 500 rows and 100,000 characters per batch. Duplicate references within a batch or database reject the entire batch. No file of raw statement credentials is stored. Credits mean receipts into the organisation bank account. Matching requires an independently authorised admin distinct from importer, posted BANK journal, same date, amount and direction, one-to-one uniqueness, and a reviewer note confirming evidence. For a verified fee UPI claim the bank reference must also match. Bank matching never creates a payment or journal. No live bank feed, running balance verification, multi-account/many-to-one settlement reconciliation, unmatch UI or arbitrary bank CSV parsing. Do not import before the organisation account is ready except controlled development fixtures.

## Sandbox refund (`/admin/zoho-sandbox`)

Existing working V10 browser checkout and signed payment webhook receiver remain. After installing, retain existing sandbox environment values, and opt in privately:

```
HSJA_ZOHO_SANDBOX_REFUNDS_ENABLED=true
```

Restart dev server. Open a previously VERIFIED ₹100 test payment and confirm the full test refund request. No real funds move. Before request, server re-reads payment and checks account scope, session, reference, amount and zero refunded amount. A unique refund reservation is committed before calling provider; at most one request per checkout (even if failed or unknown). No automatic retry of an ambiguous provider POST. Use Check refund status for a confirmed refund ID; for unknown outcome check the Zoho Sandbox dashboard. Original checkout history remains historical verification, with separate refund state. Use a fresh test checkout for subsequent refund testing. Refund API scopes are already included by the existing OAuth script; reauthorise only if scope access is missing, without exposing credentials.

Provider documentation: https://www.zoho.com/in/payments/api/v1/refunds/ and https://www.zoho.com/in/payments/developerdocs/sandbox/testing/. Only `https://paymentssandbox.zoho.in` is contacted. Refund webhooks not added; payment webhooks are existing V10 signed event receiver and are not proof of payment. Actual provider calls have not been performed by this release author.

## Public donation enquiries (`/donate`)

Uses existing rate-limited contact form with DONATION category; review in `/admin/contact-messages?category=DONATION`. It does not take payments or create donor ledgers, promises, donation receipts or tax deduction claims. No foreign-source contribution path. Footer link available via website settings and default presentation. Existing stored custom footer is not overwritten. Bank, merchant onboarding, commencement compliance and verified tax approval remain blockers to real collection. Existing student bank claims and donation acknowledgement functionality remain unchanged.

## Validation and limitations

90 new deterministic helper assertions and 432 previous helper assertions passed on the uploaded baseline plus V11 changes. 418 TypeScript/TSX files parsed without syntax diagnostics; standalone new policy helpers passed strict TypeScript checks with ES2017 target. Original 57 models retained; only Organization, User and SandboxCheckout receive new relation fields, with 3 new models and additive migration. All 30 original migration SQL files, package manifests, signup OTP and branch registration fixes and both Zoho diagnostic scripts byte-identical. Full dependency installation in authoring environment failed ENOTCACHED (offline cache); full Prisma validation, DB migration, ESLint, production build, authorisation/DB/browser/provider integration testing remain pending on local system. No claim of security audit. No production DB or external services modified.

## Functional test checklist

- V10 role logins, sandbox checkout, existing payment and NGO receipts unchanged.
- Create a draft using a development source and reject a duplicate. Maker cannot post. Separate FINANCE+NGO admin approves; verify trial balance and CSV totals. Reject another draft and create corrected draft. Create and approve a reversal; verify net arithmetic.
- Using two authorised test admins and fictional development statement data, import canonical CSV; duplicate batch fails atomically; mismatched amount/date/direction rejects; exact one-to-one match succeeds; repeated match fails. Verify no operational payment changes.
- Try finance page/API and CSV as unauthorised role; attempt cross-organisation IDs; expect denial. Test date/amount validation and concurrency.
- Enable sandbox refunds; run one verified test checkout refund and check status; repeat request must be rejected, no live ledger effect. Verify unknown/failed state behaviour.
- Submit test donation enquiry and filter DONATION in admin; no receipt or payment should appear.
- Run real signed payment webhook delivery only when secure HTTPS development deployment is available; use V10 webhook docs. Never expose live keys.

## Remaining for future releases

Actual online fee/donation checkout linked to verified merchant and bank, live gateway controls, refund webhook delivery, provider settlements, complete general ledger/financial statements, reconciliation of grouped settlements and bank-specific imports, statutory tax receipts and reporting, compliance reminders, full website CMS/i18n, automated communication, native mobile apps, independent regression/security/performance/deployment checks. V11 is a finance foundation, not final completion of Phase 35 or 32.

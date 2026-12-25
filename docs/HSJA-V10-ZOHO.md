# HSJA V10 — Zoho sandbox browser laboratory

This release is sandbox only. Do not enter actual card data, UPI PIN, real donor data, or use live credentials. The laboratory is only available to Super Admin and has no relation to real admissions, payments, donations, receipts or ledgers. The two V9 diagnostic scripts are preserved.

## Enable the local laboratory

1. Back up the development database and review/apply migration `20261225120000_sandbox_checkout_hindi_content` (30th migration). Run `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`, then `npx prisma migrate deploy` only after confirming the database target. Run lint/build.
2. Copy the original private `.env` into this project; retain the working Neon and Resend settings. Do not commit or upload `.env`.
3. Start `npm run dev`, sign in as Super Admin, open `/admin/zoho-sandbox`. Copy the organisation UUID shown on this page into the variable below. Stop the server before editing `.env`.

```dotenv
HSJA_ZOHO_SANDBOX_WEB_ENABLED=true
HSJA_ZOHO_SANDBOX_ORGANIZATION_ID=YOUR_ACTUAL_ORGANISATION_UUID
```

The existing `HSJA_ZOHO_SANDBOX_ENABLED=true`, `ACCOUNT_ID`, `CLIENT_ID`, `CLIENT_SECRET`, `REFRESH_TOKEN`, and `API_KEY` (all with `HSJA_ZOHO_SANDBOX_` prefix) are required. Do not duplicate variable definitions. The server refreshes access tokens using the refresh token and caches them in process memory. No token is logged or returned to the browser. The sandbox widget API key and account ID are returned to an authorised browser after creating a session because the official widget requires them; never use a live API key here. Existing command-line diagnostics still need their own short-lived access token. The browser laboratory does not use or overwrite that variable.

4. Restart `npm run dev`. Open the laboratory and click Test student fee or Test domestic donation. Both create a separate INR 100 simulation. Use the provider's official sandbox testing guide, not real personal/bank details. A widget result is not proof of payment: status is retrieved from the sandbox API, then a succeeded payment is checked against the exact session, reference, currency, amount, captured amount and zero refunds. If any field is missing or differs, it stays unverified. Check status again later if pending. Session creation is reserved before external request; on an ambiguous response check Zoho's dashboard and do not blindly retry. The laboratory does not import the earlier command-line session.
5. Confirm a simulated success and a cancelled/failed attempt. Check that real fees, donation records, financial reports and receipts remain unchanged. Verify Central Admin, Student and Teacher cannot open the laboratory or call its API.

## Webhook (optional, after HTTPS is available)

Do not expose the local development application, database, or `.env` through a public tunnel just for this test. In a secured HTTPS development deployment, configure the Sandbox dashboard's Developer Space > Webhooks endpoint as `https://YOUR-DEV-HOST/api/webhooks/zoho-sandbox`, with only `payment.succeeded` and `payment.failed` events. The dashboard creates a dedicated webhook signing key, distinct from the checkout signing key. Use:

```dotenv
HSJA_ZOHO_SANDBOX_WEBHOOK_ENABLED=true
HSJA_ZOHO_SANDBOX_WEBHOOK_SIGNING_KEY=YOUR_SANDBOX_WEBHOOK_SIGNING_KEY
```

Set in private environment, not source. Receiver checks raw-byte HMAC-SHA256, header `X-Zoho-Webhook-Signature` with `t` and `v`, a 10-minute timestamp freshness policy, sandbox `live_mode:false`, exact account, event string ID, and session ownership. Body capped at 128 KiB. Matched event IDs are unique; duplicate deliveries do not duplicate records. Older delayed deliveries can fail freshness validation; use server-side Check status to recover, not a relaxed signature check. Only a small event metadata record is stored; never store raw customer payload. Receiver does not post financial records or contact Zoho. A matched webhook is not payment verification. Review dashboard delivery logs for successful 2xx and verify replay, tamper and cross-account rejection. No live endpoint or real merchant onboarding is part of this release.

## References (official)
- https://www.zoho.com/in/payments/developerdocs/sandbox/integration/
- https://www.zoho.com/in/payments/developerdocs/sandbox/testing/
- https://www.zoho.com/in/payments/api/v1/widget/
- https://www.zoho.com/in/payments/api/v1/online-payment-session/
- https://www.zoho.com/in/payments/api/v1/payments/
- https://www.zoho.com/in/payments/developerdocs/web-integration/org-oauth/
- https://www.zoho.com/in/payments/developerdocs/webhooks/verification/
- https://www.zoho.com/in/payments/api/v1/webhooks-events/

# Zoho Payments India — sandbox only

This release provides an opt-in command-line diagnostic, not checkout, a webhook receiver, refunds, or live gateway integration. There is no route from test sessions to HSJA financial tables. The fixed base URL is `https://paymentssandbox.zoho.in/api/v1`; redirects are refused. No real customer information is sent. Create sends a fixed INR 100 simulated session; read retrieves a supplied sandbox session ID. The script deliberately does not print raw responses or access tokens.

1. Open https://paymentssandbox.zoho.in/ and create your sandbox account.
2. Follow https://www.zoho.com/in/payments/developerdocs/sandbox/setup/ for sandbox OAuth credentials and the account ID. Use sandbox scopes `ZohoPaySandbox.payments.CREATE` and `ZohoPaySandbox.payments.READ`. Obtain a short-lived access token using the documented OAuth process. Never send these credentials over chat.
3. In your private `.env` only: `HSJA_ZOHO_SANDBOX_ENABLED=true`, `HSJA_ZOHO_SANDBOX_ACCOUNT_ID=...`, `HSJA_ZOHO_SANDBOX_ACCESS_TOKEN=...`.
4. `node --env-file=.env scripts/zoho-sandbox.mjs create`
5. `node --env-file=.env scripts/zoho-sandbox.mjs read SESSION_ID`
6. Disable after testing; remove expired tokens. Check the sandbox dashboard if a create request times out; no automatic retry.

Official sources: https://www.zoho.com/in/payments/developerdocs/sandbox/ and https://www.zoho.com/in/payments/api/v1/online-payment-session/ (session creation/retrieval contract). No provider request was executed in this release environment.

Before live work: secure merchant approval for BOTH fees and genuine domestic donations, organisation settlement account and company commencement compliance, approved policies, separate sandbox and live credentials, persisted orders and idempotency, signed webhooks with replay defense and server-side amount/currency/order verification, refund and settlement reconciliation, test failure/duplicate/timeout outcomes, then explicit release approval. Do not replace sandbox URL with live URL in this diagnostic.

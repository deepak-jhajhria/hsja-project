# HSJA Security & Operations Runbook

This document records code-level hardening and the operational controls that must be completed in the hosting and Neon dashboards. It is not a penetration-test certificate.

## Implemented in this update

- Global browser security response headers are configured in `next.config.ts`.
- `X-Powered-By` is disabled.
- `proxy.ts` applies browser-facing API perimeter checks to non-auth API mutations:
  - rejects cross-origin `Origin` values when supplied;
  - rejects declared request bodies larger than 1 MiB;
  - requires JSON content type for POST/PUT/PATCH (DELETE is exempt).
- Neon Auth API endpoints are excluded from those perimeter checks to avoid interfering with the authentication protocol.
- Course JSON-LD serialization escapes HTML-significant characters before embedding data in a script element.

Route handlers must continue to perform authentication, authorization, schema validation, and organization/branch scoping. Proxy checks are defense-in-depth, not a replacement for route-level controls.

## Phase 2–5 review notes

- Review every route in `app/api` after any feature change. A successful build does not prove authorization correctness.
- Do not expose database IDs as authorization: every object lookup and mutation must include the caller's organization, branch, or student ownership scope.
- Never use `$queryRawUnsafe` or `$executeRawUnsafe` with user-controlled strings.
- Keep secrets server-only. Never prefix secrets with `NEXT_PUBLIC_`.
- Do not render user-authored HTML. If rich HTML becomes a requirement, use a maintained sanitizer with an explicit allowlist before rendering.
- The current project has a `StudentDocument.fileUrl` data field but no dedicated upload/storage API was found in the supplied source. Do not treat a URL field as secure file storage. Before enabling document uploads, implement private object storage, MIME/content inspection, size limits, random object keys, authorization on every download, and malware scanning.
- A process-local rate limiter is not reliable on serverless or multi-instance hosting. Use a shared rate-limit store (for example, Redis/Upstash or a database-backed atomic counter) before production exposure of OTP, sign-in, password-reset, and other abuse-sensitive endpoints. Provider-level Neon Auth limits should also be reviewed.

## Phase 6: performance and database operations

Before production:
1. Run `npx prisma validate` and `npx prisma generate`.
2. Review query plans for high-volume dashboard, payment, admission, and report queries using representative data.
3. Add indexes only after confirming query predicates and migration impact. Do not blindly add indexes to production.
4. Configure connection pooling and limits for the selected hosting platform and Neon compute size.
5. Set request timeouts and platform concurrency limits appropriate to the application.
6. Monitor slow queries, connection saturation, error rates, and server response latency.

## Phase 7: backup and disaster recovery

These controls must be configured in the Neon and hosting dashboards; source code cannot enable them reliably.

1. Confirm Neon plan supports the required restore/PITR window and configure retention.
2. Confirm automated backups/restore points are enabled and record retention.
3. Take a pre-deployment restore point before schema migrations.
4. Test restoring a Neon branch from a restore point into a separate branch. Never test recovery by overwriting production.
5. Record the restore procedure, responsible operator, and target RPO/RTO.
6. Keep production and development credentials separate. Restrict production database credentials to the production environment.
7. Store `DATABASE_URL`, `DIRECT_URL`, Neon Auth keys, Resend keys, and OTP secrets only in the hosting provider's encrypted environment-variable store.
8. Verify deployment access controls, mandatory MFA, least-privilege team membership, and audit logs.
9. Confirm domain HTTPS and redirect HTTP to HTTPS at the hosting/CDN layer.
10. Run a restore drill before declaring disaster recovery ready.

## Required environment variables

The app currently uses `DATABASE_URL` and `DIRECT_URL`; email change flows also use `RESEND_API_KEY`, `EMAIL_FROM`, and `EMAIL_OTP_SECRET`. Configure values in the hosting environment, not in source control. `NEXT_PUBLIC_SITE_URL` should be set to the canonical HTTPS origin for production metadata.

Never commit `.env` files or paste secret values into support chats.

## Validation commands

Run locally after applying this update:

```bash
npm ci
npx prisma validate
npx prisma generate
npx tsc --noEmit
npm run lint
npm run build
```

Then run the Phase 8 test plan against a non-production environment with dummy accounts and data. Include cross-student, cross-branch, cross-organization, unauthenticated, CSRF/cross-origin, oversized-body, invalid-content-type, OTP abuse, payment/refund authorization, and document-access tests.

## Completion criteria

Do not mark Phase 2–7 fully complete until the route-by-route review, runtime tests, hosting configuration, Neon restore drill, and performance checks are evidenced. This runbook is intentionally explicit about controls that cannot be verified from a source ZIP alone.

## Phase 2 hardening update (2026-12-23)

- API mutation perimeter now rejects browser requests explicitly marked `Sec-Fetch-Site: cross-site`, in addition to the existing Origin host check. This is defense-in-depth and does not replace route-level authentication, authorization, or application-specific CSRF controls.
- HSTS was reduced to `max-age=31536000`. `includeSubDomains` and `preload` were removed because the project has no confirmed production-domain/subdomain readiness in this audit context. Re-enable those directives only after confirming every subdomain is HTTPS-only and preload requirements are met.
- The proxy's 1 MiB check validates the declared `Content-Length` header only; it is not a hard streaming-body limit when the header is absent or untrusted. Configure an upstream platform request-size limit and add route-level streaming limits before accepting uploads.

Validation note: these changes were reviewed in source, but this patch was not run through the project's installed Next.js/TypeScript toolchain in the audit container. Run `npx tsc --noEmit` and `npm run build` after applying.

## Phase 2 follow-up: concurrent email OTP issuance

The student email-change OTP send endpoint now serializes issuance per student with a PostgreSQL transaction-scoped advisory lock. The rate-limit query and OTP reservation happen while holding that lock, so simultaneous requests from separate application instances cannot both pass the same cooldown/hourly-count check. A new OTP record is reserved before contacting the email provider; if delivery fails, that reservation is marked consumed. Failed delivery still counts toward the hourly issuance limit, which is intentional to prevent repeated provider-triggering attempts.

Validation required after applying this update:

1. Request an OTP and verify that it arrives and can be submitted once.
2. Immediately request another OTP for the same student/email; expect HTTP 429.
3. Send two requests concurrently from the same student/email; at most one should pass the cooldown check.
4. Confirm requests to another student's account remain isolated.
5. Confirm provider failure does not leave a usable OTP in the database.

This control is database-backed and works across multiple app instances. It is not a substitute for edge-level IP/device abuse controls. The application must have PostgreSQL support for `pg_advisory_xact_lock` and `hashtextextended` (standard supported PostgreSQL functions).


## Phase 3–5 implementation update (2026-12-23)

See `SECURITY-PHASE-3-4-5-UPDATE.md` for the exact controls, migration, and validation plan. A PostgreSQL-backed rate limiter is now used by profile sync, OTP verification, and document upload/download; OTP issuance retains its existing database lock and quota. Student document bytes are stored privately in PostgreSQL with file-signature checks and ownership-checked downloads. Antivirus scanning is not integrated, and CSP is report-only pending browser violation review. Do not mark Phases 3–5 fully complete until the listed runtime tests, malware-scanning decision, and CSP tightening review are completed.

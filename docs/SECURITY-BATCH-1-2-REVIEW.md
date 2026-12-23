# HSJA Security Batch 1 & 2 — Source Review and Implementation Notes

## Scope reviewed

This review used the uploaded HSJA project source. It included the Next.js proxy and response headers, all 40 API route files, authentication permission helpers, Prisma schema, student email-change OTP/approval routes, public course JSON-LD, and source searches for upload controls, storage handlers, unsafe raw SQL, browser storage and DOM HTML sinks.

## Implemented in this update

### API/browser perimeter
- Rejects browser mutation requests carrying `Sec-Fetch-Site: cross-site`.
- Validates the complete Origin (scheme, host and port) against the request origin when Origin is present.
- Rejects malformed and oversized declared Content-Length values (1 MiB limit).
- Requires JSON content type for mutation requests that declare a body.
- Adds `Cache-Control: no-store` and `Pragma: no-cache` to non-Neon-Auth API responses.
- These checks are defense-in-depth and do not replace route authentication, authorization, schema validation, or actual streamed-body limits.

### Database query indexes
Added composite indexes for common filters identified in dashboard/report/content query patterns:
- Admission: branch + status + admission date.
- Payment: status + paid date.
- Refund: status + processed date.
- WebsitePage and News: publication + archive + publication date.

A Prisma migration is included. Apply it only after backing up the Development database and reviewing the SQL.

## Audit findings and boundaries

### File upload/storage (Phase 4)
The source currently has a `StudentDocument.fileUrl` database field, but this uploaded project contains no file input, upload API route, storage SDK integration, or file-serving route. Therefore there is no implemented upload pipeline in this source to harden. Do not treat Phase 4 as completed until the product's intended document-storage provider and upload workflow are defined and implemented securely.

### CSP (Phase 5)
A Content Security Policy was not added automatically. The current project uses Next.js and third-party authentication; a restrictive CSP can break framework scripts, auth flows, images, or styles if allowed sources are not first inventoried and tested. CSP should be introduced in report-only mode first, then tightened using observed requirements.

### Shared rate limiting (Phase 3)
The existing OTP endpoints have application-level per-student/email controls and transaction locking. A global, distributed rate limiter for all public/admin APIs is not included. A reliable cross-instance limiter needs a defined shared store and policy; process-local memory counters would be unsafe in serverless/multi-instance deployment.

### Database security and performance (Phase 6)
The migration adds query-aligned indexes only. It does not change Neon roles, grants, connection pool settings, backup retention, or production data. Index usefulness must be confirmed with representative `EXPLAIN (ANALYZE, BUFFERS)` results after migration; indexes have write/storage costs.

### Deployment and recovery (Phase 7)
Code cannot enable or verify Neon backup/PITR, restore a backup, configure hosting secrets, or confirm production TLS without access to the relevant provider dashboards. Those remain operator tasks.

## Required operator steps

1. Back up the Development database.
2. Review `prisma/migrations/20261223143000_add_query_performance_indexes/migration.sql`.
3. Run `npx prisma format`.
4. Run `npx prisma migrate dev --name add_query_performance_indexes` only if Prisma does not already recognize the included migration; otherwise use the project's normal migration workflow. Do not create a duplicate migration.
5. Run `npx prisma generate`.
6. Run `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
7. Test every API mutation from the browser and verify legitimate same-origin requests still work.
8. Test that API responses carrying student/payment data have `Cache-Control: no-store`.
9. Compare query plans before/after the new indexes.
10. Configure and test Neon backup/PITR and restore in the provider dashboard before production.

## Important status

This update is a source-level hardening batch, not a certification or completed penetration test. Phase 3, Phase 4, Phase 5, Phase 6, Phase 7 and Phase 8 must remain open until their remaining implementation and runtime checks pass. In particular, the absence of an upload pipeline and the lack of provider-dashboard access prevent claiming full completion of Batch 1 and Batch 2.

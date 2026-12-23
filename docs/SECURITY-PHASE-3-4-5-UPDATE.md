# HSJA Security Update — Phases 3, 4 and 5

This update adds application-level controls. It is not a penetration-test report and does not certify production readiness.

## Phase 3 — API and abuse controls

- Added a PostgreSQL-backed fixed-window rate limiter in `lib/security/rate-limit.ts`. The atomic `INSERT .. ON CONFLICT .. RETURNING` operation is shared across application instances; it does not depend on process memory.
- Applied limits to profile synchronization, student email OTP verification, document uploads and document downloads. Email OTP issuance already has its own PostgreSQL advisory-lock cooldown/hourly quota.
- API proxy keeps the JSON request limit at 1 MiB and allows a 6,000,000-byte multipart request only for `POST /api/student/documents`.
- The proxy rejects cross-site browser mutations, mismatched Origin, malformed/oversized declared Content-Length and unsupported body content types.

Limits are currently user/account scoped. They are not a replacement for edge/WAF IP reputation controls. The proxy checks declared Content-Length; hosting ingress must also enforce a hard streamed request-body limit.

## Phase 4 — student document handling

- Added authenticated student document list and upload endpoints.
- Added private download endpoint with student ownership checks on every request; no public object URL is exposed.
- Accepted formats are PDF, JPEG and PNG; maximum file size is 5 MiB. MIME is checked against file signatures, names are sanitized, and uploads/downloads are rate-limited.
- File bytes are stored in PostgreSQL (`StudentDocument.fileData`) to avoid introducing a public filesystem or unconfigured third-party storage bucket. This increases database size and backup/restore volume; use object storage for large-scale production workloads.
- Student profile edit screen includes upload and download controls.

**Not included:** antivirus/malware scanning. The application must not be described as malware-scanned. Before accepting documents at scale or from untrusted public users, integrate a managed malware scanning service or quarantine workflow and test malicious-file handling. Existing records with only `fileUrl` and no `fileData` will not be downloadable through the new private route.

## Phase 5 — browser security

- Added a `Content-Security-Policy-Report-Only` baseline to observe likely policy violations without breaking current pages while scripts/assets/auth dependencies are inventoried.
- Existing security headers and `X-Powered-By` removal remain enabled.
- The report-only policy deliberately retains broad HTTPS and inline allowances for compatibility. It is not an enforcement policy. Tighten it after browser testing and add nonce/hash-based script policy before switching to enforcement.
- User-authored rich HTML remains unsupported; course JSON-LD escaping remains in place.

## Database migration

Apply the new migration in the Development branch first:

```bash
npx prisma migrate dev
npx prisma generate
npx prisma validate
```

The migration adds document metadata/blob columns and `RateLimitBucket`. Back up the Development branch before applying. Do not run `migrate dev --name ...` because the migration is already present in this update.

## Validation checklist

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Then test with dummy accounts:
1. Student A can upload and download their own PDF/JPG/PNG.
2. Student B cannot download Student A's document, even with a copied UUID.
3. Reject renamed non-image/non-PDF content, SVG, HTML, empty files and files above 5 MiB.
4. Upload/download limits return HTTP 429 after threshold and work across two app instances.
5. Profile sync and OTP verification return HTTP 429 when their limits are exceeded.
6. Cross-origin/cross-site mutation and oversized request checks return 403/413.
7. Inspect browser console/network for CSP report-only violations, then tighten policy in a separate tested change.

## Operations

Periodically purge expired rate-limit rows (e.g. via a scheduled SQL task):

```sql
DELETE FROM "RateLimitBucket" WHERE "expiresAt" < NOW();
```

Keep PostgreSQL storage growth, backup retention and restore time under review because document bytes are stored in the database.

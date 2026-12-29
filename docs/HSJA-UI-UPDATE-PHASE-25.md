# HSJA Phase 25 — Private Malware Scanning

## Scope

Phase 25 adds a self-hosted ClamAV service and a fail-closed integration for all current upload entry points:

- Student documents
- Recruitment applicant documents (including masked Aadhaar uploads)
- Recruitment resumes
- Admin public-media drafts
- Admin legal-record PDFs

The Next.js application sends only raw file bytes to the configured scanner. It does not send the filename, applicant reference, student ID, document label, or other application metadata.

## Security behavior

- Files are scanned before they are written to PostgreSQL.
- Only an explicit `clean` verdict is accepted.
- An infected verdict returns HTTP 422 and the file is not stored.
- Missing scanner configuration, timeouts, network errors, non-HTTPS production URLs, malformed responses, or any non-clean verdict fail closed with HTTP 503.
- Scan status is stored as `CLEAN` only after a clean verdict.
- Existing records receive `UNSCANNED` by default. Download and public-media routes serve only `CLEAN` records. Existing records therefore remain unavailable until a controlled rescan/re-upload process has scanned them.
- Legal-record verification also requires a clean scan.
- ClamAV signature validation is not a substitute for PDF parsing/sanitization, image re-encoding, or manual review of uploaded content.

## Private scanner deployment

The scanner is a separate Docker service; do not run ClamAV inside the Next.js serverless function.

1. Provision a private Linux VM with Docker Compose and enough memory for ClamAV (2 GB RAM or more is recommended).
2. Copy `security-scanner/` to that VM.
3. Create a strong token with `openssl rand -hex 32`. Put it in the VM's private environment as `SCANNER_API_TOKEN`.
4. Create a Cloudflare Tunnel and set `CLOUDFLARED_TUNNEL_TOKEN` on the VM.
5. Configure the tunnel hostname to route to `http://scanner-api:8080`.
6. Protect that hostname with a Cloudflare Access Service Auth policy. Do not expose the Docker API or ClamAV TCP port 3310.
7. Start the services with `docker compose --env-file .env up -d --build`.
8. Check `docker compose ps` and scanner logs. ClamAV must finish its initial signature database download before scans can pass.

The Compose file does not publish a host port for ClamAV or the scanner API. The tunnel is the only ingress path. The scanner API additionally requires its own bearer token.

## Application environment

Set these server-only values in the HSJA application hosting environment:

```env
HSJA_MALWARE_SCANNER_URL=https://scan.example.org/scan
HSJA_MALWARE_SCANNER_TOKEN=<same private SCANNER_API_TOKEN>
HSJA_MALWARE_SCANNER_ACCESS_CLIENT_ID=<Cloudflare Access service token client ID>
HSJA_MALWARE_SCANNER_ACCESS_CLIENT_SECRET=<Cloudflare Access service token secret>
```

Never prefix these values with `NEXT_PUBLIC_`, commit them, or paste them into chat. If Cloudflare Access Service Auth is not used, omit both Access values and enforce an equivalent network allowlist and HTTPS policy at the scanner edge.

## Development database migration

Back up the Development database first, then run:

```bash
npx prisma migrate dev
npx prisma generate
npm run test:phase25
npm run test:phase24
npm run test:v15-regression
npx tsc --noEmit
npm run lint
npm run build
```

Do not apply this migration to Production until the scanner has been deployed, the application environment variables are set, the legacy-file rescan plan is approved, and the complete release checks pass.

## Existing file handling and legacy rescan

The migration marks all previously stored files `UNSCANNED`. They are intentionally hidden from download/public serving. Do not manually change their status to `CLEAN`.

After the private scanner and Development environment variables are configured, back up the Development database and run a dry run first:

```bash
HSJA_RESCAN_TARGET=DEVELOPMENT npm run rescan:legacy-uploads
```

Review the clean/infected totals. Only after reviewing the results, run the write mode:

```bash
HSJA_RESCAN_TARGET=DEVELOPMENT npm run rescan:legacy-uploads -- --apply
```

The script processes records in small batches, scans bytes without sending filenames or personal metadata, marks only explicit clean verdicts as `CLEAN`, and marks detections as `INFECTED`. Scanner or database failures stop the run; they never mark a file clean. Run it against Development first. Do not run it against Production until the Development results and backup/restore procedure have been reviewed.

## Current completion boundary

Source integration and offline tests do not prove that the private VM, Cloudflare Access policy, ClamAV signatures, hosting secrets, or live file flows are configured. Phase 25 is not production-ready until those operator checks are completed.

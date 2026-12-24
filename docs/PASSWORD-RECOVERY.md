# HSJA password recovery

## Before testing

Use dedicated Development accounts and inboxes you control. Do not copy addresses, reset URLs, passwords, cookies or verification codes into tickets, screenshots or logs. A successful request alone does not confirm delivery.

1. Check the branch in Neon before opening Auth. Compare the endpoint for the running app's `DATABASE_URL`, `DIRECT_URL` and `NEON_AUTH_BASE_URL`. A pooled hostname has an extra `-pooler` suffix. Check the database name too. The CLI default can differ from the running app.
2. In an authorized private view compare the active HSJA profile, portal assignment, unique `authUserId`, Neon user ID, email, verification and credential provider. Never inspect credential contents. For a Student, check both the student profile and active Student membership at an active branch.
3. Follow the matching case below. Keep account discovery out of the public reset form.

| Private finding | Action |
| --- | --- |
| Existing ID and sign-in address match | Use that account's own address. An existing link is resolved by ID. |
| No identity | Confirm the mailbox with the account owner. Use only an approved onboarding process that verifies ownership through Neon. Never create users on a reset request. If signup is disabled, the existing signup page cannot activate the account. |
| Matching identity, no link | The user must verify the exact registered email with Neon and sign in. Profile sync can then bind the active registration. A successful password reset by itself does not establish this link. |
| Existing link with a different email | Stop and verify who owns both records. Recover only through the existing Neon sign-in inbox if the owner controls it. Preserve the original ID. An authorized administrator must reconcile the records with the owner before testing the intended address. |
| Inactive account, duplicate, stale ID, inaccessible inbox or disputed ownership | Escalate privately. Do not relink by email, create a replacement identity or change permissions to get a reset through. |

For an ordinary Student address change, use the student portal's verification and admin approval process. If the intended email is already in Prisma, that process rejects it as unchanged. Have an authorized operator verify ownership and reconcile the existing ID through the approved support process. Do not use an intermediate address. Ordinary profile edits cannot change or clear a linked email.

## Development tests

Run the first three tests separately, with no session in the browser opening the link. Record only the role, environment, time, pass/fail and any HTTP status.

- [ ] **Admin** — Start at `/auth/admin`. Select Forgot password, submit the Admin sign-in email and confirm receipt in that inbox only.
- [ ] **Teacher** — Repeat from `/auth/teacher`. Also submit the Teacher address with the test Admin signed in. Confirm receipt only in the Teacher inbox.
- [ ] **Student** — Repeat from `/auth/student`. Confirm receipt only in the Student inbox.
- [ ] **Each role** — Open a fresh email link in a private window. Confirm it lands at the expected origin on `/auth/reset-password` without requiring login. Try mismatched passwords, then matching new passwords of 8–128 characters. Confirm the update message and return to sign-in. Sign in with the new password, check the correct portal and verify the old password fails.
- [ ] **Unregistered and Prisma-only addresses** — Use controlled addresses. Compare the public status, body and UI with an eligible submission. No identity should be created or linked. Check that neither mailbox receives a reset.
- [ ] **Input and mobile** — Empty and malformed addresses should fail validation. Check mixed case, pending buttons, visible errors and no horizontal scrolling at 320 and 375 pixels.
- [ ] **Missing, expired and reused links** — Visit the reset page directly, open a link after its expiry and reopen an already used link. Also try submitting a second tab opened before the first reset. All should offer a new link and leave the password unchanged.
- [ ] **Rate limits** — Use a stubbed provider for repeated requests. The app allows 10 attempts per source address per five-minute window for each operation separately. Attempt 11 returns 429. Check upstream 429, connection failure and an untrusted callback origin. Do not send a burst of real mail.
- [ ] **Profile edits** — Saving unchanged linked email with unrelated edits works. Changing it or clearing it through ordinary staff/student edits returns 409 without a partial update. Unlinked registrations remain editable.

## Production review before release

- [ ] In Vercel, review Production and Preview separately. Keep database and Auth settings on the same intended branch. Check the server-only `NEON_AUTH_COOKIE_SECRET` is configured, without printing it. No public Auth URL variable is needed. The browser calls `/api/auth` on its own origin.
- [ ] Check `NEXT_PUBLIC_SITE_URL` against the deployed site. The reset destination uses the actual browser origin. Confirm each approved origin is trusted on the correct Neon branch and has working HTTPS. Recheck the deployed build after any approved configuration change.
- [ ] Confirm the intended production HSJA profiles, memberships and Neon identities exist together. Do not copy Development accounts or switch a production deployment to Development.
- [ ] Check Neon Auth email sign-in, signup policy, verification method and sender. If using verification codes, ensure the onboarding flow actually accepts the code. Changing HSJA's Resend variables alone does not configure Neon Auth. Review delivery, suppression, bounce and rate-limit evidence privately for a controlled test mailbox.
- [ ] Get explicit approval before changing production data, provider settings, trusted origins or deployment settings. Repeat the three role tests using approved production test accounts after release.

See [Neon password reset](https://neon.com/docs/auth/guides/password-reset), [email verification](https://neon.com/docs/auth/guides/email-verification) and [production setup](https://neon.com/docs/auth/production-checklist).

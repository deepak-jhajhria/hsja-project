-- A pending invitation has an approving admin. An owner request awaits admin review.
CREATE TABLE "AccountActivation" (
    "userId" UUID PRIMARY KEY REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "organizationId" UUID NOT NULL,
    "authUserId" TEXT NOT NULL,
    "profileEmail" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "approvedById" UUID,
    "assignment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CHECK (("approvedById" IS NULL AND "profileEmail" <> "email")
        OR ("approvedById" IS NOT NULL AND "profileEmail" = "email" AND "approvedById" <> "userId"))
);
CREATE UNIQUE INDEX "AccountActivation_authUserId_key" ON "AccountActivation"("authUserId");
CREATE UNIQUE INDEX "AccountActivation_email_key" ON "AccountActivation"("email");
CREATE INDEX "AccountActivation_organizationId_expiresAt_idx" ON "AccountActivation"("organizationId", "expiresAt");

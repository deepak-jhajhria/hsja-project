CREATE TABLE "RecruitmentEmailOtp" (
  "id" UUID NOT NULL,
  "organizationId" UUID NOT NULL,
  "email" TEXT NOT NULL,
  "otpHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "verifiedAt" TIMESTAMP(3),
  "consumedAt" TIMESTAMP(3),
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "RecruitmentEmailOtp_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "RecruitmentEmailOtp_organizationId_email_createdAt_idx" ON "RecruitmentEmailOtp"("organizationId","email","createdAt");
CREATE INDEX "RecruitmentEmailOtp_expiresAt_consumedAt_idx" ON "RecruitmentEmailOtp"("expiresAt","consumedAt");

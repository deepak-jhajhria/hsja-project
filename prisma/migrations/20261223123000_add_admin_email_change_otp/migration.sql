-- CreateTable
CREATE TABLE "AdminEmailChangeOtp" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "otpHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminEmailChangeOtp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AdminEmailChangeOtp_userId_email_createdAt_idx" ON "AdminEmailChangeOtp"("userId", "email", "createdAt");

-- CreateIndex
CREATE INDEX "AdminEmailChangeOtp_expiresAt_idx" ON "AdminEmailChangeOtp"("expiresAt");

-- AddForeignKey
ALTER TABLE "AdminEmailChangeOtp" ADD CONSTRAINT "AdminEmailChangeOtp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

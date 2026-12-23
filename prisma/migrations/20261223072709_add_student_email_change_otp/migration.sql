-- CreateTable
CREATE TABLE "StudentEmailChangeOtp" (
    "id" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "otpHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentEmailChangeOtp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudentEmailChangeOtp_studentId_email_createdAt_idx" ON "StudentEmailChangeOtp"("studentId", "email", "createdAt");

-- CreateIndex
CREATE INDEX "StudentEmailChangeOtp_expiresAt_idx" ON "StudentEmailChangeOtp"("expiresAt");

-- AddForeignKey
ALTER TABLE "StudentEmailChangeOtp" ADD CONSTRAINT "StudentEmailChangeOtp_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

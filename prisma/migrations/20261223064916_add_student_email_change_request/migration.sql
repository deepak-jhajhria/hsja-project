-- CreateEnum
CREATE TYPE "EmailChangeRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "StudentEmailChangeRequest" (
    "id" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "newEmail" TEXT NOT NULL,
    "status" "EmailChangeRequestStatus" NOT NULL DEFAULT 'PENDING',
    "verifiedAt" TIMESTAMP(3) NOT NULL,
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "adminRemarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentEmailChangeRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudentEmailChangeRequest_studentId_status_idx" ON "StudentEmailChangeRequest"("studentId", "status");

-- CreateIndex
CREATE INDEX "StudentEmailChangeRequest_status_createdAt_idx" ON "StudentEmailChangeRequest"("status", "createdAt");

-- CreateIndex
CREATE INDEX "StudentEmailChangeRequest_newEmail_status_idx" ON "StudentEmailChangeRequest"("newEmail", "status");

-- AddForeignKey
ALTER TABLE "StudentEmailChangeRequest" ADD CONSTRAINT "StudentEmailChangeRequest_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentEmailChangeRequest" ADD CONSTRAINT "StudentEmailChangeRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "ProfileUpdateRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "StudentProfileUpdateRequest" (
    "id" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "gender" TEXT,
    "fatherName" TEXT,
    "motherName" TEXT,
    "address" TEXT,
    "city" TEXT,
    "district" TEXT,
    "state" TEXT,
    "postalCode" TEXT,
    "qualification" TEXT,
    "status" "ProfileUpdateRequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedById" UUID,
    "reviewedAt" TIMESTAMP(3),
    "adminRemarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentProfileUpdateRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudentProfileUpdateRequest_studentId_status_idx" ON "StudentProfileUpdateRequest"("studentId", "status");

-- CreateIndex
CREATE INDEX "StudentProfileUpdateRequest_status_createdAt_idx" ON "StudentProfileUpdateRequest"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "StudentProfileUpdateRequest" ADD CONSTRAINT "StudentProfileUpdateRequest_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TYPE "BranchRoleType" ADD VALUE 'STAFF';
ALTER TYPE "ContactMessageStatus" ADD VALUE 'CONTACTED';
ALTER TYPE "ContactMessageStatus" ADD VALUE 'IN_PROGRESS';
ALTER TYPE "ContactMessageStatus" ADD VALUE 'CLOSED';
ALTER TABLE "ContactMessage" ALTER COLUMN "email" DROP NOT NULL,
ADD COLUMN "reference" TEXT, ADD COLUMN "category" TEXT NOT NULL DEFAULT 'GENERAL',
ADD COLUMN "qualification" TEXT, ADD COLUMN "sourcePage" TEXT,
ADD COLUMN "consentAt" TIMESTAMP(3), ADD COLUMN "internalNotes" TEXT,
ADD COLUMN "followUpAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "ContactMessage_reference_key" ON "ContactMessage"("reference");
CREATE TABLE "WorkspaceRecord" (
  "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "kind" TEXT NOT NULL,
  "title" TEXT NOT NULL, "body" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "branchId" UUID, "batchId" UUID, "eventDate" TIMESTAMP(3), "imageUrl" TEXT,
  "createdById" UUID NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "WorkspaceRecord_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "WorkspaceRecord_organizationId_kind_status_idx" ON "WorkspaceRecord"("organizationId", "kind", "status");
CREATE INDEX "WorkspaceRecord_branchId_batchId_idx" ON "WorkspaceRecord"("branchId", "batchId");
CREATE TABLE "AuditLog" (
  "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "actorId" UUID NOT NULL,
  "action" TEXT NOT NULL, "entity" TEXT NOT NULL, "entityId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AuditLog_organizationId_createdAt_idx" ON "AuditLog"("organizationId", "createdAt");

CREATE TABLE "AttendanceRecord" ("id" UUID NOT NULL, "admissionId" UUID NOT NULL, "batchId" UUID NOT NULL, "day" DATE NOT NULL, "status" TEXT NOT NULL CHECK ("status" IN ('PRESENT','ABSENT','LEAVE')), "recordedById" UUID NOT NULL, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "AttendanceRecord_pkey" PRIMARY KEY ("id"), CONSTRAINT "AttendanceRecord_admission_fkey" FOREIGN KEY ("admissionId") REFERENCES "Admission"("id") ON DELETE RESTRICT ON UPDATE CASCADE, CONSTRAINT "AttendanceRecord_batch_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE, CONSTRAINT "AttendanceRecord_recorder_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE);
CREATE UNIQUE INDEX "AttendanceRecord_admissionId_day_key" ON "AttendanceRecord"("admissionId", "day");
CREATE INDEX "AttendanceRecord_batchId_day_idx" ON "AttendanceRecord"("batchId", "day");

ALTER TABLE "ContactMessage" ADD COLUMN "organizationId" UUID;
UPDATE "ContactMessage" SET "organizationId" = (SELECT "id" FROM "Organization" LIMIT 1) WHERE (SELECT count(*) FROM "Organization") = 1;
CREATE INDEX "ContactMessage_organizationId_createdAt_idx" ON "ContactMessage"("organizationId", "createdAt");
ALTER TABLE "WorkspaceRecord" ADD COLUMN "targetPage" TEXT;

ALTER TABLE "WorkspaceRecord" ADD CONSTRAINT "WorkspaceRecord_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "WorkspaceRecord" ADD CONSTRAINT "WorkspaceRecord_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "WorkspaceRecord" ADD CONSTRAINT "WorkspaceRecord_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "WorkspaceRecord" ADD CONSTRAINT "WorkspaceRecord_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ContactMessage" ADD CONSTRAINT "ContactMessage_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "Notification" ("id" UUID NOT NULL, "organizationId" UUID NOT NULL, "userId" UUID NOT NULL, "title" TEXT NOT NULL, "body" TEXT NOT NULL, "readAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "Notification_pkey" PRIMARY KEY ("id"), CONSTRAINT "Notification_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE, CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE);
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt");

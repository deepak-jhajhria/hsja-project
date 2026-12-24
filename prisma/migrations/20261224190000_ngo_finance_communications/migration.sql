BEGIN;
-- Additive: preserve previous ledgers, applications, and migrations.
ALTER TABLE "Organization" ADD COLUMN "websiteLogoId" UUID;
ALTER TABLE "Branch" ADD COLUMN "allowBatchEditing" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN "allowOptionalReminders" BOOLEAN NOT NULL DEFAULT true;
CREATE TABLE "NgoActivity" ("id" UUID PRIMARY KEY,"projectId" UUID NOT NULL,"title" TEXT NOT NULL,"kind" TEXT NOT NULL,"day" DATE NOT NULL,"status" TEXT NOT NULL DEFAULT 'PLANNED',"outcome" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "NgoActivity_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "NgoProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CHECK ("kind" IN ('ACTIVITY','MILESTONE')),CHECK ("status" IN ('PLANNED','COMPLETED','CANCELLED')));
CREATE INDEX "NgoActivity_projectId_day_idx" ON "NgoActivity"("projectId","day");
CREATE TABLE "NgoParticipation" ("id" UUID PRIMARY KEY,"activityId" UUID NOT NULL,"participantId" UUID NOT NULL,"status" TEXT NOT NULL,"minutes" INTEGER NOT NULL DEFAULT 0,"notes" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "NgoParticipation_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "NgoActivity"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CONSTRAINT "NgoParticipation_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "NgoParticipant"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CHECK ("status" IN ('ASSIGNED','PRESENT','ABSENT','CANCELLED')),CHECK ("minutes" BETWEEN 0 AND 1440));
CREATE UNIQUE INDEX "NgoParticipation_activityId_participantId_key" ON "NgoParticipation"("activityId","participantId");
CREATE INDEX "NgoParticipation_participantId_idx" ON "NgoParticipation"("participantId");
CREATE TABLE "NgoGrant" ("id" UUID PRIMARY KEY,"organizationId" UUID NOT NULL,"projectId" UUID NOT NULL,"title" TEXT NOT NULL,"funder" TEXT NOT NULL,"kind" TEXT NOT NULL,"status" TEXT NOT NULL DEFAULT 'PROPOSED',"awarded" DECIMAL(14,2) NOT NULL DEFAULT 0,"received" DECIMAL(14,2) NOT NULL DEFAULT 0,"reportDue" DATE,"notes" TEXT NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "NgoGrant_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CONSTRAINT "NgoGrant_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "NgoProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CHECK ("kind" IN ('CSR','GRANT')),CHECK ("status" IN ('PROPOSED','AWARDED','CLOSED','CANCELLED')),CHECK ("received">=0 AND "awarded">="received"));
CREATE INDEX "NgoGrant_organizationId_status_idx" ON "NgoGrant"("organizationId","status");
ALTER TABLE "NgoLedgerEntry" ADD COLUMN "reviewedById" UUID, ADD COLUMN "reviewedAt" TIMESTAMP(3), ADD COLUMN "reviewNote" TEXT, ADD COLUMN "grantId" UUID;
ALTER TABLE "NgoLedgerEntry" ADD CONSTRAINT "NgoLedgerEntry_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE, ADD CONSTRAINT "NgoLedgerEntry_grantId_fkey" FOREIGN KEY ("grantId") REFERENCES "NgoGrant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PublicApplication" ADD COLUMN "volunteerId" UUID;
ALTER TABLE "PublicApplication" ADD CONSTRAINT "PublicApplication_volunteerId_fkey" FOREIGN KEY ("volunteerId") REFERENCES "NgoParticipant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "PublicApplication_volunteerId_key" ON "PublicApplication"("volunteerId");
CREATE TABLE "ScheduledNotice" ("id" UUID PRIMARY KEY,"organizationId" UUID NOT NULL,"userId" UUID NOT NULL,"authorId" UUID NOT NULL,"title" TEXT NOT NULL,"body" TEXT NOT NULL,"dueAt" TIMESTAMP(3) NOT NULL,"status" TEXT NOT NULL DEFAULT 'PENDING',"processedAt" TIMESTAMP(3),"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "ScheduledNotice_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CONSTRAINT "ScheduledNotice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CONSTRAINT "ScheduledNotice_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CHECK ("status" IN ('PENDING','SENT','SKIPPED','CANCELLED')));
CREATE INDEX "ScheduledNotice_organizationId_status_dueAt_idx" ON "ScheduledNotice"("organizationId","status","dueAt");
-- Replace only the existing single-column status check; keep amount and kind checks.
DO $$ DECLARE old_name text; BEGIN
 SELECT conname INTO STRICT old_name FROM pg_constraint WHERE conrelid='"NgoLedgerEntry"'::regclass AND contype='c' AND pg_get_constraintdef(oid) LIKE '%POSTED%' AND pg_get_constraintdef(oid) LIKE '%VOID%';
 EXECUTE format('ALTER TABLE "NgoLedgerEntry" DROP CONSTRAINT %I',old_name);
END $$;
ALTER TABLE "NgoLedgerEntry" ADD CONSTRAINT "NgoLedgerEntry_status_check" CHECK ("status" IN ('PENDING','POSTED','REJECTED','VOID'));
-- Replace only the original application-kind/target consistency check.
DO $$ DECLARE old_name text; BEGIN
 SELECT conname INTO STRICT old_name FROM pg_constraint WHERE conrelid='"PublicApplication"'::regclass AND contype='c' AND pg_get_constraintdef(oid) LIKE '%ADMISSION%' AND pg_get_constraintdef(oid) LIKE '%JOB%';
 EXECUTE format('ALTER TABLE "PublicApplication" DROP CONSTRAINT %I',old_name);
END $$;
ALTER TABLE "PublicApplication" ADD CONSTRAINT "PublicApplication_check" CHECK (("kind"='ADMISSION' AND "batchId" IS NOT NULL AND "jobId" IS NULL AND "volunteerId" IS NULL) OR ("kind"='JOB' AND "jobId" IS NOT NULL AND "batchId" IS NULL AND "admissionId" IS NULL AND "volunteerId" IS NULL) OR ("kind"='VOLUNTEER' AND "batchId" IS NULL AND "jobId" IS NULL AND "admissionId" IS NULL));

COMMIT;

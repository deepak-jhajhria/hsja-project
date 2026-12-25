BEGIN;
ALTER TABLE "Organization" ADD COLUMN "accountInviteTemplate" JSONB;
CREATE TABLE "ClassSession" (
 "id" UUID NOT NULL, "batchId" UUID NOT NULL, "teacherId" UUID NOT NULL, "createdById" UUID NOT NULL,
 "day" DATE NOT NULL, "startMinute" INTEGER NOT NULL, "endMinute" INTEGER NOT NULL, "title" TEXT NOT NULL, "room" TEXT,
 "cancelledAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "ClassSession_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "ClassSession_time_check" CHECK ("startMinute" >= 0 AND "endMinute" <= 1440 AND "endMinute" > "startMinute"),
 CONSTRAINT "ClassSession_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "ClassSession_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "ClassSession_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "ClassSession_batchId_day_startMinute_idx" ON "ClassSession"("batchId","day","startMinute");
CREATE INDEX "ClassSession_teacherId_day_startMinute_idx" ON "ClassSession"("teacherId","day","startMinute");
CREATE TABLE "AccountInviteDelivery" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "userId" UUID NOT NULL, "actorId" UUID NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'PENDING', "providerId" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "processedAt" TIMESTAMP(3),
 CONSTRAINT "AccountInviteDelivery_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "AccountInviteDelivery_status_check" CHECK ("status" IN ('PENDING','ACCEPTED','FAILED','UNKNOWN')),
 CONSTRAINT "AccountInviteDelivery_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AccountInviteDelivery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AccountInviteDelivery_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "AccountInviteDelivery_organizationId_createdAt_idx" ON "AccountInviteDelivery"("organizationId","createdAt");
CREATE INDEX "AccountInviteDelivery_userId_createdAt_idx" ON "AccountInviteDelivery"("userId","createdAt");
COMMIT;

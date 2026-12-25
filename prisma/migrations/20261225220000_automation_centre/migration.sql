BEGIN;
ALTER TABLE "Organization" ADD COLUMN "automationSettings" JSONB;
CREATE TABLE "AutomationRun" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "ownerId" UUID NOT NULL,
 "day" TEXT NOT NULL, "trigger" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'RESERVED',
 "feeCount" INTEGER NOT NULL DEFAULT 0, "eligibleCount" INTEGER NOT NULL DEFAULT 0,
 "complianceStatus" TEXT NOT NULL DEFAULT 'SKIPPED', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "finishedAt" TIMESTAMP(3),
 CONSTRAINT "AutomationRun_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "AutomationRun_state_check" CHECK ("status" IN ('RESERVED','COMPLETED','ATTENTION') AND "trigger" IN ('MANUAL','SCHEDULER') AND "feeCount" BETWEEN 0 AND 100 AND "eligibleCount" BETWEEN 0 AND 500 AND "complianceStatus" IN ('SKIPPED','RESERVED','ACCEPTED','FAILED','UNKNOWN')),
 CONSTRAINT "AutomationRun_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AutomationRun_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AutomationRun_organizationId_day_key" ON "AutomationRun"("organizationId","day");
CREATE INDEX "AutomationRun_organizationId_createdAt_idx" ON "AutomationRun"("organizationId","createdAt");
CREATE TABLE "AutomationDelivery" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "runId" UUID NOT NULL, "userId" UUID NOT NULL,
 "kind" TEXT NOT NULL, "period" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'RESERVED', "providerId" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "processedAt" TIMESTAMP(3),
 CONSTRAINT "AutomationDelivery_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "AutomationDelivery_state_check" CHECK ("kind" IN ('FEE_IN_APP','COMPLIANCE_EMAIL') AND "status" IN ('RESERVED','SENT','ACCEPTED','FAILED','UNKNOWN')),
 CONSTRAINT "AutomationDelivery_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AutomationDelivery_runId_fkey" FOREIGN KEY ("runId") REFERENCES "AutomationRun"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "AutomationDelivery_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "AutomationDelivery_organizationId_kind_userId_period_key" ON "AutomationDelivery"("organizationId","kind","userId","period");
CREATE INDEX "AutomationDelivery_organizationId_createdAt_idx" ON "AutomationDelivery"("organizationId","createdAt");
CREATE INDEX "AutomationDelivery_runId_idx" ON "AutomationDelivery"("runId");
COMMIT;

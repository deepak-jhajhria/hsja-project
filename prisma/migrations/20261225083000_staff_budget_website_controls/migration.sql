BEGIN;
ALTER TABLE "OrganizationRole" ADD COLUMN "actionGrants" JSONB;
ALTER TABLE "Organization" ADD COLUMN "homepageLayout" JSONB;
ALTER TABLE "Branch" ADD COLUMN "allowStudentRegistration" BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE "StaffTask" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "branchId" UUID NOT NULL,
 "assigneeId" UUID NOT NULL, "creatorId" UUID NOT NULL, "title" TEXT NOT NULL, "body" TEXT NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'OPEN', "dueAt" DATE, "progressNote" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "StaffTask_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "StaffTask_status_check" CHECK ("status" IN ('OPEN','IN_PROGRESS','SUBMITTED','COMPLETED','CANCELLED')),
 CONSTRAINT "StaffTask_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "StaffTask_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "StaffTask_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "StaffTask_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "StaffTask_organizationId_status_idx" ON "StaffTask"("organizationId","status");
CREATE INDEX "StaffTask_assigneeId_branchId_status_idx" ON "StaffTask"("assigneeId","branchId","status");
CREATE TABLE "BranchBudget" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "branchId" UUID NOT NULL,
 "fiscalYear" INTEGER NOT NULL, "amount" DECIMAL(14,2) NOT NULL, "recordedById" UUID NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "BranchBudget_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "BranchBudget_amount_check" CHECK ("amount" >= 0),
 CONSTRAINT "BranchBudget_year_check" CHECK ("fiscalYear" BETWEEN 2000 AND 2100),
 CONSTRAINT "BranchBudget_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BranchBudget_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BranchBudget_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "BranchBudget_branchId_fiscalYear_key" ON "BranchBudget"("branchId","fiscalYear");
CREATE INDEX "BranchBudget_organizationId_fiscalYear_idx" ON "BranchBudget"("organizationId","fiscalYear");
COMMIT;

CREATE TABLE "Donation" (
"id" UUID NOT NULL DEFAULT gen_random_uuid(),"organizationId" UUID NOT NULL,"reference" TEXT NOT NULL,"receiptNumber" TEXT,
"name" TEXT NOT NULL,"email" TEXT NOT NULL,"phone" TEXT NOT NULL,"address" TEXT,"pan" TEXT,
"amount" DECIMAL(14,2) NOT NULL,"purpose" TEXT NOT NULL DEFAULT 'GENERAL',"anonymous" BOOLEAN NOT NULL DEFAULT false,
"utr" TEXT NOT NULL,"status" TEXT NOT NULL DEFAULT 'PENDING',"reviewNote" TEXT,"reviewedById" UUID,"reviewedAt" TIMESTAMP(3),
"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
CONSTRAINT "Donation_pkey" PRIMARY KEY ("id"),
CONSTRAINT "Donation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
CONSTRAINT "Donation_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE);
CREATE UNIQUE INDEX "Donation_reference_key" ON "Donation"("reference");
CREATE UNIQUE INDEX "Donation_receiptNumber_key" ON "Donation"("receiptNumber");
CREATE INDEX "Donation_organizationId_createdAt_idx" ON "Donation"("organizationId","createdAt");
CREATE INDEX "Donation_organizationId_status_createdAt_idx" ON "Donation"("organizationId","status","createdAt");
CREATE INDEX "Donation_organizationId_utr_idx" ON "Donation"("organizationId","utr");

CREATE UNIQUE INDEX "Donation_organizationId_utr_ci_key" ON "Donation"("organizationId", lower("utr"));

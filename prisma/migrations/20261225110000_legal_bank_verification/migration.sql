BEGIN;
CREATE TABLE "LegalRecord" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "kind" TEXT NOT NULL, "reference" TEXT NOT NULL, "authority" TEXT NOT NULL,
 "issuedOn" DATE NOT NULL, "validUntil" DATE, "status" TEXT NOT NULL DEFAULT 'DRAFT', "publicApproved" BOOLEAN NOT NULL DEFAULT false,
 "fileData" BYTEA, "sizeBytes" INTEGER NOT NULL DEFAULT 0, "recordedById" UUID NOT NULL, "reviewedById" UUID, "reviewedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "LegalRecord_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "LegalRecord_state_check" CHECK ("status" IN ('DRAFT','VERIFIED','ARCHIVED') AND (NOT "publicApproved" OR ("status"='VERIFIED' AND "kind" IN ('INCORPORATION','SECTION_8','DARPAN','E_ANUDAAN','SECTION_332','SECTION_354')))),
 CONSTRAINT "LegalRecord_date_check" CHECK ("validUntil" IS NULL OR "validUntil">="issuedOn"),
 CONSTRAINT "LegalRecord_size_check" CHECK (("fileData" IS NULL AND "sizeBytes"=0) OR ("fileData" IS NOT NULL AND "sizeBytes" BETWEEN 1 AND 1048576 AND octet_length("fileData")="sizeBytes")),
 CONSTRAINT "LegalRecord_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "LegalRecord_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "LegalRecord_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "LegalRecord_organizationId_kind_status_idx" ON "LegalRecord"("organizationId","kind","status");
CREATE TABLE "BankPaymentClaim" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "admissionId" UUID NOT NULL, "submittedById" UUID NOT NULL,
 "amount" DECIMAL(10,2) NOT NULL, "bankReference" TEXT NOT NULL, "claimedDay" DATE NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'PENDING', "confirmedReference" TEXT, "creditedOn" DATE, "reviewNote" TEXT, "reviewedById" UUID, "reviewedAt" TIMESTAMP(3), "paymentId" UUID, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "BankPaymentClaim_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "BankPaymentClaim_amount_check" CHECK ("amount">0),
 CONSTRAINT "BankPaymentClaim_state_check" CHECK (("status"='PENDING' AND "paymentId" IS NULL AND "confirmedReference" IS NULL AND "creditedOn" IS NULL AND "reviewedAt" IS NULL AND "reviewedById" IS NULL) OR ("status"='REJECTED' AND "paymentId" IS NULL AND "confirmedReference" IS NULL AND "creditedOn" IS NULL AND "reviewedAt" IS NOT NULL AND "reviewedById" IS NOT NULL) OR ("status"='VERIFIED' AND "paymentId" IS NOT NULL AND "confirmedReference" IS NOT NULL AND "creditedOn" IS NOT NULL AND "reviewedAt" IS NOT NULL AND "reviewedById" IS NOT NULL)),
 CONSTRAINT "BankPaymentClaim_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BankPaymentClaim_admissionId_fkey" FOREIGN KEY ("admissionId") REFERENCES "Admission"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BankPaymentClaim_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BankPaymentClaim_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BankPaymentClaim_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "BankPaymentClaim_confirmedReference_key" ON "BankPaymentClaim"("confirmedReference");
CREATE UNIQUE INDEX "BankPaymentClaim_paymentId_key" ON "BankPaymentClaim"("paymentId");
CREATE INDEX "BankPaymentClaim_organizationId_status_createdAt_idx" ON "BankPaymentClaim"("organizationId","status","createdAt");
CREATE INDEX "BankPaymentClaim_admissionId_createdAt_idx" ON "BankPaymentClaim"("admissionId","createdAt");
COMMIT;

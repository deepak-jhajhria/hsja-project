BEGIN;
CREATE TABLE "FinanceJournal" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "sourceKey" TEXT NOT NULL,
 "day" DATE NOT NULL, "debit" TEXT NOT NULL, "credit" TEXT NOT NULL,
 "amount" DECIMAL(14,2) NOT NULL, "memo" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'DRAFT',
 "makerId" UUID NOT NULL, "reviewerId" UUID, "reviewedAt" TIMESTAMP(3), "reviewNote" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "FinanceJournal_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "FinanceJournal_accounts_check" CHECK ("amount">0 AND "debit"<>"credit" AND "debit" IN ('BANK','CASH','CLEARING','RECEIVABLE','PAYABLE','OPENING_FUND','FEE_INCOME','DONATION_INCOME','REFUND_EXPENSE','NGO_EXPENSE','BANK_CHARGE','OTHER_INCOME','OTHER_EXPENSE') AND "credit" IN ('BANK','CASH','CLEARING','RECEIVABLE','PAYABLE','OPENING_FUND','FEE_INCOME','DONATION_INCOME','REFUND_EXPENSE','NGO_EXPENSE','BANK_CHARGE','OTHER_INCOME','OTHER_EXPENSE')),
 CONSTRAINT "FinanceJournal_review_check" CHECK (("status"='DRAFT' AND "reviewerId" IS NULL AND "reviewedAt" IS NULL AND "reviewNote" IS NULL) OR ("status" IN ('POSTED','REJECTED') AND "reviewerId" IS NOT NULL AND "reviewerId"<>"makerId" AND "reviewedAt" IS NOT NULL AND "reviewNote" IS NOT NULL)),
 CONSTRAINT "FinanceJournal_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "FinanceJournal_makerId_fkey" FOREIGN KEY ("makerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "FinanceJournal_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "FinanceJournal_organizationId_sourceKey_key" ON "FinanceJournal"("organizationId","sourceKey");
CREATE INDEX "FinanceJournal_organizationId_status_day_idx" ON "FinanceJournal"("organizationId","status","day");
CREATE TABLE "BankStatementLine" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "reference" TEXT NOT NULL,
 "day" DATE NOT NULL, "direction" TEXT NOT NULL, "amount" DECIMAL(14,2) NOT NULL,
 "importerId" UUID NOT NULL, "journalId" UUID, "matcherId" UUID, "matchedAt" TIMESTAMP(3), "matchNote" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "BankStatementLine_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "BankStatementLine_amount_check" CHECK ("amount">0 AND "direction" IN ('CREDIT','DEBIT')),
 CONSTRAINT "BankStatementLine_match_check" CHECK (("journalId" IS NULL AND "matcherId" IS NULL AND "matchedAt" IS NULL AND "matchNote" IS NULL) OR ("journalId" IS NOT NULL AND "matcherId" IS NOT NULL AND "matcherId"<>"importerId" AND "matchedAt" IS NOT NULL AND "matchNote" IS NOT NULL)),
 CONSTRAINT "BankStatementLine_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BankStatementLine_importerId_fkey" FOREIGN KEY ("importerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BankStatementLine_matcherId_fkey" FOREIGN KEY ("matcherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "BankStatementLine_journalId_fkey" FOREIGN KEY ("journalId") REFERENCES "FinanceJournal"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "BankStatementLine_journalId_key" ON "BankStatementLine"("journalId");
CREATE UNIQUE INDEX "BankStatementLine_organizationId_reference_key" ON "BankStatementLine"("organizationId","reference");
CREATE INDEX "BankStatementLine_organizationId_day_idx" ON "BankStatementLine"("organizationId","day");
CREATE TABLE "SandboxRefund" (
 "id" UUID NOT NULL, "checkoutId" UUID NOT NULL, "actorId" UUID NOT NULL, "refundId" TEXT,
 "status" TEXT NOT NULL DEFAULT 'RESERVED', "checkedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "SandboxRefund_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "SandboxRefund_state_check" CHECK ("status" IN ('RESERVED','UNKNOWN','initiated','succeeded','failed','canceled','pending') AND ("status" IN ('RESERVED','UNKNOWN') OR "refundId" IS NOT NULL)),
 CONSTRAINT "SandboxRefund_checkoutId_fkey" FOREIGN KEY ("checkoutId") REFERENCES "SandboxCheckout"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "SandboxRefund_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SandboxRefund_checkoutId_key" ON "SandboxRefund"("checkoutId");
CREATE UNIQUE INDEX "SandboxRefund_refundId_key" ON "SandboxRefund"("refundId");
COMMIT;

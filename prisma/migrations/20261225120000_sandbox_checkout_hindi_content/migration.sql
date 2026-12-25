BEGIN;
ALTER TABLE "Organization" ADD COLUMN "hindiContent" JSONB;
CREATE TABLE "SandboxCheckout" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "actorId" UUID NOT NULL,
 "accountId" TEXT NOT NULL, "purpose" TEXT NOT NULL, "reference" TEXT NOT NULL,
 "sessionId" TEXT, "paymentId" TEXT, "status" TEXT NOT NULL DEFAULT 'RESERVED',
 "providerStatus" TEXT, "checkedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "SandboxCheckout_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "SandboxCheckout_purpose_check" CHECK ("purpose" IN ('FEE_TEST','DONATION_TEST')),
 CONSTRAINT "SandboxCheckout_status_check" CHECK ("status" IN ('RESERVED','UNKNOWN','CREATED','UNVERIFIED','VERIFIED') AND ("status"<>'VERIFIED' OR ("sessionId" IS NOT NULL AND "paymentId" IS NOT NULL))),
 CONSTRAINT "SandboxCheckout_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "SandboxCheckout_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SandboxCheckout_reference_key" ON "SandboxCheckout"("reference");
CREATE UNIQUE INDEX "SandboxCheckout_sessionId_key" ON "SandboxCheckout"("sessionId");
CREATE UNIQUE INDEX "SandboxCheckout_paymentId_key" ON "SandboxCheckout"("paymentId");
CREATE INDEX "SandboxCheckout_organizationId_createdAt_idx" ON "SandboxCheckout"("organizationId","createdAt");
CREATE TABLE "SandboxWebhookEvent" (
 "eventId" TEXT NOT NULL, "checkoutId" UUID NOT NULL, "eventType" TEXT NOT NULL, "paymentId" TEXT NOT NULL,
 "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "SandboxWebhookEvent_pkey" PRIMARY KEY ("eventId"),
 CONSTRAINT "SandboxWebhookEvent_event_check" CHECK ("eventType" IN ('payment.succeeded','payment.failed')),
 CONSTRAINT "SandboxWebhookEvent_checkoutId_fkey" FOREIGN KEY ("checkoutId") REFERENCES "SandboxCheckout"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "SandboxWebhookEvent_checkoutId_receivedAt_idx" ON "SandboxWebhookEvent"("checkoutId","receivedAt");
CREATE TABLE "WrittenExam" (
 "id" UUID NOT NULL, "batchId" UUID NOT NULL, "authorId" UUID NOT NULL,
 "title" TEXT NOT NULL, "prompt" TEXT NOT NULL, "maxMarks" INTEGER NOT NULL, "closesAt" TIMESTAMP(3) NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'PUBLISHED', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "WrittenExam_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "WrittenExam_state_check" CHECK ("maxMarks" BETWEEN 1 AND 100 AND "status" IN ('PUBLISHED','ARCHIVED')),
 CONSTRAINT "WrittenExam_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "WrittenExam_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "WrittenExam_batchId_status_idx" ON "WrittenExam"("batchId","status");
CREATE TABLE "WrittenAttempt" (
 "id" UUID NOT NULL, "examId" UUID NOT NULL, "admissionId" UUID NOT NULL, "answer" TEXT NOT NULL,
 "marks" INTEGER, "feedback" TEXT, "gradedById" UUID, "gradedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "WrittenAttempt_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "WrittenAttempt_state_check" CHECK (("marks" IS NULL AND "gradedById" IS NULL AND "gradedAt" IS NULL AND "feedback" IS NULL) OR ("marks" IS NOT NULL AND "marks" BETWEEN 0 AND 100 AND "gradedById" IS NOT NULL AND "gradedAt" IS NOT NULL AND "feedback" IS NOT NULL)),
 CONSTRAINT "WrittenAttempt_examId_fkey" FOREIGN KEY ("examId") REFERENCES "WrittenExam"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "WrittenAttempt_admissionId_fkey" FOREIGN KEY ("admissionId") REFERENCES "Admission"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "WrittenAttempt_gradedById_fkey" FOREIGN KEY ("gradedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "WrittenAttempt_examId_admissionId_key" ON "WrittenAttempt"("examId","admissionId");
CREATE INDEX "WrittenAttempt_admissionId_idx" ON "WrittenAttempt"("admissionId");
ALTER TABLE "Organization" ADD COLUMN "communicationTemplate" JSONB;
CREATE TABLE "CommunicationDelivery" (
 "id" UUID NOT NULL, "organizationId" UUID NOT NULL, "actorId" UUID NOT NULL,
 "kind" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'RESERVED', "providerId" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "processedAt" TIMESTAMP(3),
 CONSTRAINT "CommunicationDelivery_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "CommunicationDelivery_state_check" CHECK ("kind" IN ('TEST','COMPLIANCE') AND "status" IN ('RESERVED','ACCEPTED','FAILED','UNKNOWN')),
 CONSTRAINT "CommunicationDelivery_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "CommunicationDelivery_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "CommunicationDelivery_organizationId_createdAt_idx" ON "CommunicationDelivery"("organizationId","createdAt");
COMMIT;

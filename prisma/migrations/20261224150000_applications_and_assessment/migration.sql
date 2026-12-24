-- Additive only: public applications and batch quizzes. Review on Development before deployment.
CREATE TABLE "PublicApplication" (
 "id" UUID PRIMARY KEY, "organizationId" UUID NOT NULL, "batchId" UUID, "jobId" UUID, "admissionId" UUID,
 "kind" TEXT NOT NULL, "reference" TEXT NOT NULL, "trackingHash" TEXT NOT NULL, "name" TEXT NOT NULL, "email" TEXT, "phone" TEXT NOT NULL,
 "qualification" TEXT, "statement" TEXT NOT NULL, "consentAt" TIMESTAMP(3) NOT NULL, "status" TEXT NOT NULL DEFAULT 'PENDING', "reviewNote" TEXT,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "PublicApplication_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "PublicApplication_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "PublicApplication_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "WorkspaceRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CONSTRAINT "PublicApplication_admissionId_fkey" FOREIGN KEY ("admissionId") REFERENCES "Admission"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
 CHECK (("kind"='ADMISSION' AND "batchId" IS NOT NULL AND "jobId" IS NULL) OR ("kind"='JOB' AND "jobId" IS NOT NULL AND "batchId" IS NULL AND "admissionId" IS NULL)),
 CHECK ("status" IN ('PENDING','UNDER_REVIEW','APPROVED','REJECTED','CANCELLED')));
CREATE UNIQUE INDEX "PublicApplication_reference_key" ON "PublicApplication"("reference");
CREATE UNIQUE INDEX "PublicApplication_admissionId_key" ON "PublicApplication"("admissionId");
CREATE INDEX "PublicApplication_organizationId_kind_status_createdAt_idx" ON "PublicApplication"("organizationId","kind","status","createdAt");
CREATE INDEX "PublicApplication_batchId_idx" ON "PublicApplication"("batchId");
CREATE INDEX "PublicApplication_jobId_idx" ON "PublicApplication"("jobId");
CREATE TABLE "AcademicQuiz" ("id" UUID PRIMARY KEY,"batchId" UUID NOT NULL,"title" TEXT NOT NULL,"instructions" TEXT NOT NULL,"questions" JSONB NOT NULL,"closesAt" TIMESTAMP(3),"status" TEXT NOT NULL DEFAULT 'PUBLISHED',"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,CONSTRAINT "AcademicQuiz_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CHECK ("status" IN ('PUBLISHED','ARCHIVED')));
CREATE INDEX "AcademicQuiz_batchId_status_idx" ON "AcademicQuiz"("batchId","status");
CREATE TABLE "QuizAttempt" ("id" UUID PRIMARY KEY,"quizId" UUID NOT NULL,"admissionId" UUID NOT NULL,"answers" JSONB NOT NULL,"correct" INTEGER NOT NULL,"total" INTEGER NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "QuizAttempt_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "AcademicQuiz"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CONSTRAINT "QuizAttempt_admissionId_fkey" FOREIGN KEY ("admissionId") REFERENCES "Admission"("id") ON DELETE RESTRICT ON UPDATE CASCADE,CHECK ("total">0 AND "correct">=0 AND "correct"<="total"));
CREATE UNIQUE INDEX "QuizAttempt_quizId_admissionId_key" ON "QuizAttempt"("quizId","admissionId");
CREATE INDEX "QuizAttempt_admissionId_idx" ON "QuizAttempt"("admissionId");

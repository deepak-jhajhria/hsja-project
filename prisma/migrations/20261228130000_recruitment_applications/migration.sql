ALTER TABLE "PublicApplication" ADD COLUMN "jobDetails" JSONB,
ADD COLUMN "jobSubmissionKey" TEXT,
ADD COLUMN "jobInterview" JSONB;
CREATE UNIQUE INDEX "PublicApplication_jobSubmissionKey_key" ON "PublicApplication"("jobSubmissionKey");

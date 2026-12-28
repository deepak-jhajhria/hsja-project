CREATE TABLE "RecruitmentSettings" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "applicationStartDate" DATE NOT NULL,
    "applicationEndDate" DATE NOT NULL,
    "interviewStartDate" DATE NOT NULL,
    "interviewEndDate" DATE NOT NULL,
    "ageCutoffDate" DATE NOT NULL,
    "minimumAge" INTEGER NOT NULL DEFAULT 18,
    "maximumAge" INTEGER NOT NULL DEFAULT 50,
    "salaryNote" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RecruitmentSettings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RecruitmentSettings_organizationId_key" ON "RecruitmentSettings"("organizationId");
CREATE INDEX "RecruitmentSettings_enabled_applicationStartDate_applicationEndDate_idx" ON "RecruitmentSettings"("enabled", "applicationStartDate", "applicationEndDate");

ALTER TABLE "RecruitmentSettings" ADD CONSTRAINT "RecruitmentSettings_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RecruitmentNotification" ADD COLUMN "attemptedAt" TIMESTAMP(3);
CREATE INDEX "RecruitmentNotification_channel_attemptedAt_idx" ON "RecruitmentNotification"("channel", "attemptedAt");

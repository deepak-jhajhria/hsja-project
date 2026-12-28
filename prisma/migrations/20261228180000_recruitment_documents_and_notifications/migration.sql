CREATE TABLE "ApplicationDocument" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "documentKey" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "fileData" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ApplicationDocument_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ApplicationDocument_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "PublicApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "ApplicationDocument_applicationId_documentKey_key" ON "ApplicationDocument"("applicationId", "documentKey");
CREATE INDEX "ApplicationDocument_applicationId_category_idx" ON "ApplicationDocument"("applicationId", "category");

CREATE TABLE "RecruitmentNotification" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "channel" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "providerId" TEXT,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    CONSTRAINT "RecruitmentNotification_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "RecruitmentNotification_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "PublicApplication"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "RecruitmentNotification_applicationId_createdAt_idx" ON "RecruitmentNotification"("applicationId", "createdAt");
CREATE INDEX "RecruitmentNotification_channel_status_createdAt_idx" ON "RecruitmentNotification"("channel", "status", "createdAt");

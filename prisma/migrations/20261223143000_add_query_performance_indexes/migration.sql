-- Composite indexes aligned with dashboard, reporting and public-content filters.
CREATE INDEX "Admission_branchId_status_admissionDate_idx"
ON "Admission"("branchId", "status", "admissionDate");

CREATE INDEX "Payment_status_paidAt_idx"
ON "Payment"("status", "paidAt");

CREATE INDEX "PaymentRefund_status_processedAt_idx"
ON "PaymentRefund"("status", "processedAt");

CREATE INDEX "WebsitePage_isPublished_isArchived_publishedAt_idx"
ON "WebsitePage"("isPublished", "isArchived", "publishedAt");

CREATE INDEX "News_isPublished_isArchived_publishedAt_idx"
ON "News"("isPublished", "isArchived", "publishedAt");

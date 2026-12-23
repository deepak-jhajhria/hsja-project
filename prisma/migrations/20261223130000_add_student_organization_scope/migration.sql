ALTER TABLE "StudentProfile" ADD COLUMN "organizationId" UUID;

-- Backfill existing students from their earliest admission's training centre.
UPDATE "StudentProfile" AS sp
SET "organizationId" = (
  SELECT b."organizationId"
  FROM "Admission" AS a
  INNER JOIN "Branch" AS b ON b."id" = a."branchId"
  WHERE a."studentId" = sp."id"
  ORDER BY a."createdAt" ASC
  LIMIT 1
)
WHERE EXISTS (
  SELECT 1 FROM "Admission" AS a WHERE a."studentId" = sp."id"
);

-- If the database currently has exactly one organization, assign any remaining
-- legacy student profiles to it. Multi-organization installations must map these
-- remaining profiles explicitly before relying on organization-scoped admin views.
UPDATE "StudentProfile" AS sp
SET "organizationId" = (SELECT o."id" FROM "Organization" AS o LIMIT 1)
WHERE sp."organizationId" IS NULL
  AND (SELECT COUNT(*) FROM "Organization") = 1;

CREATE INDEX "StudentProfile_organizationId_idx" ON "StudentProfile"("organizationId");

ALTER TABLE "StudentProfile"
ADD CONSTRAINT "StudentProfile_organizationId_fkey"
FOREIGN KEY ("organizationId") REFERENCES "Organization"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

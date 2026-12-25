import {prisma} from "@/lib/prisma";
type Row={id:string;title:string;status:string;activityCount:bigint;completedCount:bigint;milestoneCount:bigint;volunteerCount:bigint;beneficiaryCount:bigint;volunteerMinutes:bigint;attendanceCount:bigint};
export async function getImpactReport(organizationId:string){
 return prisma.$queryRaw<Row[]>`
 WITH scoped AS (SELECT "id", "title", "status" FROM "NgoProject" WHERE "organizationId"=${organizationId}::uuid),
 activity_totals AS (
 SELECT a."projectId",COUNT(*) AS "activityCount",COUNT(*) FILTER (WHERE a."status"='COMPLETED') AS "completedCount",COUNT(*) FILTER (WHERE a."kind"='MILESTONE' AND a."status"='COMPLETED') AS "milestoneCount"
 FROM "NgoActivity" a JOIN scoped s ON s.id=a."projectId" GROUP BY a."projectId"),
 participation_totals AS (
 SELECT a."projectId",COUNT(DISTINCT p.id) FILTER (WHERE p."kind"='VOLUNTEER') AS "volunteerCount",COUNT(DISTINCT p.id) FILTER (WHERE p."kind"='BENEFICIARY') AS "beneficiaryCount",COALESCE(SUM(x."minutes") FILTER (WHERE p."kind"='VOLUNTEER'),0) AS "volunteerMinutes",COUNT(*) AS "attendanceCount"
 FROM "NgoParticipation" x JOIN "NgoActivity" a ON a.id=x."activityId" JOIN scoped s ON s.id=a."projectId" JOIN "NgoParticipant" p ON p.id=x."participantId" AND p."organizationId"=${organizationId}::uuid
 WHERE a."status"='COMPLETED' AND x."status"='PRESENT' AND p."kind" IN ('VOLUNTEER','BENEFICIARY') AND p."consentAt" IS NOT NULL GROUP BY a."projectId")
 SELECT s.*,COALESCE(a."activityCount",0) AS "activityCount",COALESCE(a."completedCount",0) AS "completedCount",COALESCE(a."milestoneCount",0) AS "milestoneCount",COALESCE(p."volunteerCount",0) AS "volunteerCount",COALESCE(p."beneficiaryCount",0) AS "beneficiaryCount",COALESCE(p."volunteerMinutes",0) AS "volunteerMinutes",COALESCE(p."attendanceCount",0) AS "attendanceCount"
 FROM scoped s LEFT JOIN activity_totals a ON a."projectId"=s.id LEFT JOIN participation_totals p ON p."projectId"=s.id ORDER BY s.title,s.id LIMIT 1000`;
}

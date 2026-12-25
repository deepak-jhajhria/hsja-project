import {NextResponse} from "next/server";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {getImpactReport} from "@/lib/ngo-impact-report";
import {csv} from "@/lib/csv";
export async function GET(){const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"NGO");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const rows=await getImpactReport(p.organizationId);return new Response(csv([["Project","Status","Activities","Completed activities","Completed milestones","Unique volunteers within project","Unique beneficiaries within project","Volunteer minutes","Participation entries"],...rows.map(r=>[r.title,r.status,r.activityCount,r.completedCount,r.milestoneCount,r.volunteerCount,r.beneficiaryCount,r.volunteerMinutes,r.attendanceCount])]),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=hsja-programme-participation.csv","Cache-Control":"private, no-store"}});}

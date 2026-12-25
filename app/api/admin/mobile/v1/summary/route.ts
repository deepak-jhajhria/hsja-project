import {NextResponse} from "next/server";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {parseReportQuery,reportCsv,mobileRequirements} from "@/lib/mobile-report-policy";
import {getMobileReport} from "@/lib/mobile-report";

const headers={"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"};

export async function GET(request:Request){
  const query=parseReportQuery(new URL(request.url).searchParams);
  if(!query)return NextResponse.json({message:"Invalid report view, format or period (maximum 366 days, ending today or earlier)."},{status:400,headers});
  // The view is a selector, never an authorization grant. No client-supplied organisation ID.
  const requirements=mobileRequirements(query.view);
  const p=await checkApiPermission(requirements.roles,requirements.action);
  if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status,headers});
  try{
    const report=await getMobileReport(p.organizationId,query.view,query.period);
    if(query.format==="csv")return new Response(reportCsv(report),{headers:{...headers,"Content-Type":"text/csv; charset=utf-8","Content-Disposition":`attachment; filename="hsja-${query.view}-${query.period.from}-${query.period.to}.csv"`}});
    return NextResponse.json(report,{headers});
  }catch{
    return NextResponse.json({message:"Report temporarily unavailable. Try a shorter date range or contact the administrator."},{status:503,headers});
  }
}

import Link from "next/link";
import {connection} from "next/server";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {canViewAdminPath} from "@/lib/auth/admin-read-policy";
import {getMobileReport} from "@/lib/mobile-report";
import {reportPeriod,mobileRequirements,type Metric,type MobileView} from "@/lib/mobile-report-policy";
import {todayIndia} from "@/lib/timetable-policy";

export type WorkspaceParams=Promise<{from?:string|string[];to?:string|string[]}>;
const ngoLinks=[
  ["NGO operations","/admin/ngo"],
  ["Programmes & grants","/admin/ngo-programmes"],
  ["Participation report","/admin/impact-report"],
  ["Branch budgets","/admin/branch-budgets"],
] as const;
const adminLinks=[
  ["Organisation","/admin/organisation"],
  ["Students","/admin/students"],
  ["Admissions","/admin/admissions"],
  ["Timetable","/admin/timetable"],
  ["Attendance","/admin/attendance"],
  ["Fees & payments","/admin/payments"],
  ["Finance journal","/admin/finance"],
  ["Website editorial","/admin/editorial"],
  ["Automation","/admin/automation"],
  ["Legal compliance","/admin/legal"],
  ["Account controls","/admin/accounts"],
  ["NGO workspace","/admin/ngo-mobile"],
  ...ngoLinks,
] as const;

function MetricValue({metric}:{metric:Metric}){
  // Preserve exact database decimal strings; do not round monetary totals via floating point.
  const value=metric.value===null?"Not available":metric.unit==="INR"?`₹${metric.value}`:metric.unit==="percent"?`${metric.value}%`:Number(metric.value).toLocaleString("en-IN");
  return <div className="rounded-lg border bg-background p-3 min-w-0"><dt className="text-xs text-muted-foreground">{metric.label}</dt><dd className="mt-1 break-words text-lg font-bold text-primary sm:text-xl">{value}</dd></div>;
}

export async function MobileWorkspace({view,searchParams}:{view:MobileView;searchParams:WorkspaceParams}){
  await connection();
  const requirements=mobileRequirements(view);
  const p=await requireOrganizationRole(requirements.roles,requirements.action);
  const params=await searchParams;
  const today=todayIndia();
  const period=reportPeriod(params.from,params.to,today);
  const selected=period??reportPeriod(undefined,undefined,today)!;
  const report=period?await getMobileReport(p.organizationId,view,period).catch(()=>null):null;
  const isSuper=p.roles.includes("SUPER_ADMIN");
  const links=(view==="admin"?adminLinks:ngoLinks).filter(([,href])=>canViewAdminPath(href,isSuper,p.grants));
  const path=view==="admin"?"/admin/mobile":"/admin/ngo-mobile";
  const exportUrl=`/api/admin/mobile/v1/summary?view=${view}&from=${selected.from}&to=${selected.to}&format=csv`;
  return <section className="space-y-5">
    <div className="rounded-xl bg-primary text-primary-foreground p-5 sm:p-7 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide">HSJA · Secure online workspace</p>
      <h1 className="text-2xl font-bold sm:text-3xl">{view==="admin"?"Super Admin mobile workspace":"NGO mobile workspace"}</h1>
      <p className="text-sm">{view==="admin"?"Organisation-wide aggregate reports and authorised management shortcuts.":"NGO programme, participation and NGO ledger summaries. Education and central finance reports are not included in this view."}</p>
    </div>
    <article className="hsja-card p-4 space-y-3">
      <h2 className="font-bold">Reporting period (IST)</h2>
      <form method="get" className="hsja-form">
        <div className="grid gap-3 sm:grid-cols-2"><label>From<input name="from" type="date" required max={today} defaultValue={selected.from}/></label><label>To<input name="to" type="date" required max={today} defaultValue={selected.to}/></label></div>
        <button className="hsja-button" type="submit">Apply date range</button>
      </form>
      <Link href={path} className="text-sm underline">Reset to current month</Link>
      <p className="text-xs text-muted-foreground">Maximum 366 days. Current metrics are live snapshots, not historical balances. Period metrics use record dates and current statuses.</p>
      {!period&&<p role="alert" className="text-red-700">Invalid date range. Select valid dates ending today or earlier.</p>}
      {period&&!report&&<p role="alert">Report unavailable. Try a shorter range; unavailable values are not shown as zero.</p>}
      {report&&<><p className="text-xs">Generated at {report.generatedAt} (UTC). Read-only snapshot; export reruns the query.</p><Link href={exportUrl} prefetch={false} className="hsja-button hsja-button-outline" download>Download aggregate CSV</Link></>}
    </article>
    {report?.sections.map(section=><article key={section.key} className="hsja-card p-4 space-y-3">
      <div><h2 className="font-bold text-primary">{section.title}</h2><p className="text-xs text-muted-foreground">{section.basis==="current"?"Current snapshot (not date filtered)":`${selected.from} to ${selected.to}`}</p></div>
      <dl className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">{section.metrics.map(metric=><MetricValue key={metric.key} metric={metric}/>)}</dl>
    </article>)}
    <article className="hsja-card p-4 space-y-3"><h2 className="font-bold">Management shortcuts</h2><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{links.map(([label,href])=><Link key={href} href={href} prefetch={false} className="hsja-button hsja-button-outline min-h-11 justify-center">{label}</Link>)}</div></article>
    <article className="hsja-card p-4 space-y-2 text-sm"><h2 className="font-bold">Report limitations & device safety</h2><p>Participation counts distinct consenting participant records, not verified unique people or measured outcomes. Attendance excludes leave from the rate. Quiz rate is weighted by question count. The recorded ledger totals are not reconciled cash, audited accounts or statutory reports.</p><p>Use the browser menu to install HSJA or add it to the home screen where supported. Sign in online with an authorised account. The service worker stores only a generic offline notice; no private records are available offline. Sign out on shared devices. This is a web workspace, not a native APK or a new mobile authentication protocol.</p></article>
  </section>;
}

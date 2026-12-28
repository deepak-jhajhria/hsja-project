import {connection} from "next/server";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {getRecruitmentSettings} from "@/lib/recruitment-settings-server";
import {RecruitmentSettingsForm} from "@/components/admin/recruitment-settings-form";
export const metadata={title:"Recruitment settings",robots:{index:false,follow:false}};
export default async function RecruitmentSettingsPage(){
 await connection();const {organizationId}=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"APPLICATIONS");
 const settings=await getRecruitmentSettings(organizationId);
 return <section className="mx-auto max-w-3xl space-y-5"><div><h1 className="hsja-heading">Recruitment settings</h1><p className="text-sm text-muted-foreground">Control the 500-post recruitment schedule, candidate age cutoff, salary wording and tentative interview window. Changes are audited.</p></div><RecruitmentSettingsForm settings={settings}/><div className="rounded-xl border p-4 text-sm"><strong>Public application URL</strong><p className="mt-1"><a className="underline" href="/career/apply" target="_blank" rel="noreferrer">/career/apply</a></p><p className="mt-2 text-muted-foreground">Changing these settings does not deploy code, create vacancy records, approve the legal notice or publish the recruitment. The five organisation-wide JOB records must remain PUBLISHED.</p></div></section>;
}

import "server-only";
import {prisma} from "./prisma";
import {recruitmentSettingsFromRecord} from "./recruitment-settings";

export async function getRecruitmentSettings(organizationId: string) {
  const record = await prisma.recruitmentSettings.findUnique({where:{organizationId}});
  return recruitmentSettingsFromRecord(record);
}

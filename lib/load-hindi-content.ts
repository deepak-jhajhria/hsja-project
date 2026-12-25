import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {readHindiOverrides} from "@/lib/hindi-content-policy";
export async function loadHindiOverrides(){const id=await getPublicOrganizationId();if(!id)return {};const org=await prisma.organization.findUnique({where:{id},select:{hindiContent:true}});return readHindiOverrides(org?.hindiContent);}

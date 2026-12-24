import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
export async function loadWebsiteLogo(){const organizationId=await getPublicOrganizationId();if(!organizationId)return null;const org=await prisma.organization.findUnique({where:{id:organizationId},select:{websiteLogoId:true}});if(!org?.websiteLogoId)return null;const asset=await prisma.mediaAsset.findFirst({where:{id:org.websiteLogoId,organizationId,status:"PUBLISHED"},select:{id:true}});return asset?`/api/media/${asset.id}`:null;}

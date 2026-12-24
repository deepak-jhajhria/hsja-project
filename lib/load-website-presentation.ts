import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {readPresentation,defaultPresentation} from "@/lib/website-presentation";
export async function loadWebsitePresentation(){const id=await getPublicOrganizationId();if(!id)return defaultPresentation;const org=await prisma.organization.findUnique({where:{id},select:{websitePresentation:true}});return readPresentation(org?.websitePresentation);}

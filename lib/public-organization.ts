import { prisma } from "@/lib/prisma";

const HSJA_REGISTERED_NAME = "HSJA HINDWAN SEVA JYOTI ASSOCIATION";

export async function getPublicOrganizationId(): Promise<string | null> {
  const configured = process.env.HSJA_PUBLIC_ORGANIZATION_ID;
  if (configured) {
    if (!/^[0-9a-f-]{36}$/i.test(configured)) return null;
    return (await prisma.organization.findUnique({
      where: { id: configured },
      select: { id: true },
    }))?.id ?? null;
  }

  // Resolve HSJA explicitly when the database also contains other tenants.
  const hsjaOrganizations = await prisma.organization.findMany({
    where: {
      OR: [
        { registeredName: { equals: HSJA_REGISTERED_NAME, mode: "insensitive" } },
        { name: { equals: HSJA_REGISTERED_NAME, mode: "insensitive" } },
      ],
    },
    select: { id: true },
    take: 2,
  });

  if (hsjaOrganizations.length === 1) return hsjaOrganizations[0].id;
  if (hsjaOrganizations.length > 1) return null;

  // Keep the original single-tenant fallback for installations with a custom name.
  const organizations = await prisma.organization.findMany({
    select: { id: true },
    take: 2,
  });
  return organizations.length === 1 ? organizations[0].id : null;
}

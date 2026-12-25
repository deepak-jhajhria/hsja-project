
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { adminActions, actionAllowed, type AdminAction } from "@/lib/auth/action-grants";

type OrganizationRole = "SUPER_ADMIN" | "CENTRAL_ADMIN";

export async function requireOrganizationRole(
  allowedRoles: OrganizationRole[],
  required?: AdminAction | readonly AdminAction[]
) {
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    redirect("/auth/admin");
  }

  const user = await prisma.user.findUnique({
    where: {
      authUserId: session.user.id,
    },
    select: {
      id: true,
      name: true,
      status: true,
      organizationRoles: {
        select: {
          role: true,
          organizationId: true,
          actionGrants: true,
        },
      },
    },
  });

  if (!user || user.status !== "ACTIVE") {
    redirect("/unauthorized");
  }

  // Check whether the user has at least one permitted role.
  const allowedOrganizationRoles = user.organizationRoles.filter(
    (item) => allowedRoles.includes(item.role)
  );

  if (allowedOrganizationRoles.length === 0) {
    redirect("/unauthorized");
  }

  // HSJA supports one organization with multiple training centres.
  const organizationIds = [
    ...new Set(
      allowedOrganizationRoles.map(
        (item) => item.organizationId
      )
    ),
  ];

  // Prevent ambiguous organization assignments.
  if (organizationIds.length !== 1) {
    redirect("/unauthorized");
  }

  const grants = adminActions.filter(action => allowedOrganizationRoles.some(r => actionAllowed(r.role,r.actionGrants,action)));
  const needed = typeof required === "string" ? [required] : required ?? [];
  if (!needed.every(action => grants.includes(action))) redirect("/unauthorized");
  return {
    grants,
    session,
    user,
    organizationId: organizationIds[0],
    roles: allowedOrganizationRoles.map(
      (item) => item.role
    ),
  };
}


import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";

type OrganizationRole = "SUPER_ADMIN" | "CENTRAL_ADMIN";

export async function checkApiPermission(
  allowedRoles: OrganizationRole[]
) {
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    return {
      authorized: false as const,
      status: 401,
      message: "Unauthorized",
    };
  }

  const user = await prisma.user.findUnique({
    where: {
      authUserId: session.user.id,
    },
    select: {
      id: true,
      status: true,
      organizationRoles: {
        where: {
          role: {
            in: allowedRoles,
          },
        },
        select: {
          role: true,
          organizationId: true,
        },
      },
    },
  });

  if (!user || user.status !== "ACTIVE") {
    return {
      authorized: false as const,
      status: 403,
      message: "Access denied",
    };
  }

  if (user.organizationRoles.length === 0) {
    return {
      authorized: false as const,
      status: 403,
      message: "Insufficient permissions",
    };
  }

  const organizationIds = [
    ...new Set(
      user.organizationRoles.map((item) => item.organizationId)
    ),
  ];

  // HSJA currently supports one organization per admin account.
  if (organizationIds.length !== 1) {
    return {
      authorized: false as const,
      status: 403,
      message: "Invalid organization assignment.",
    };
  }

  return {
    authorized: true as const,
    user,
    organizationId: organizationIds[0],
  };
}

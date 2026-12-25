
import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import {actionAllowed,type AdminAction} from "@/lib/auth/action-grants";

type OrganizationRole = "SUPER_ADMIN" | "CENTRAL_ADMIN";

export async function checkApiPermission(
  allowedRoles: OrganizationRole[],
  action?: AdminAction | readonly AdminAction[]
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
          actionGrants:true,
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

  if(action&&!(typeof action==="string"?[action]:action).every(a=>user.organizationRoles.some(r=>actionAllowed(r.role,r.actionGrants,a))))return {authorized:false as const,status:403,message:"This action has not been delegated."};

  return {
    authorized: true as const,
    user,
    organizationId: organizationIds[0],
  };
}

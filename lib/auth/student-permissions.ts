import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";

export async function checkStudentPermission() {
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
      name: true,
      email: true,
      status: true,
      studentProfile: {
        select: {
          id: true,
          admissionNo: true,
          organizationId: true,
        },
      },
      branchMemberships: {
        where: {
          role: "STUDENT",
          status: "ACTIVE",
          branch: {
            status: "ACTIVE",
          },
        },
        select: {
          branchId: true,
          branch: {
            select: {
              organizationId: true,
            },
          },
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

  if (!user.studentProfile) {
    return {
      authorized: false as const,
      status: 403,
      message: "Student profile not found",
    };
  }

  // A student profile belongs to one organisation. Never trust a membership
  // from a different organisation to grant access to this profile's records.
  const branchIds = user.branchMemberships
    .filter(
      (membership) =>
        user.studentProfile?.organizationId !== null &&
        user.studentProfile?.organizationId !== undefined &&
        membership.branch.organizationId === user.studentProfile.organizationId
    )
    .map((membership) => membership.branchId);

  if (branchIds.length === 0) {
    return {
      authorized: false as const,
      status: 403,
      message: "No active training centre assigned to this organisation",
    };
  }

  return {
    authorized: true as const,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      status: user.status,
      studentProfile: user.studentProfile,
      branchIds,
    },
  };
}

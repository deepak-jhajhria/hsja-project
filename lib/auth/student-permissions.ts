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

  if (user.branchMemberships.length === 0) {
    return {
      authorized: false as const,
      status: 403,
      message: "No active training centre assigned",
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
      branchIds: user.branchMemberships.map(
        (membership) => membership.branchId
      ),
    },
  };
}

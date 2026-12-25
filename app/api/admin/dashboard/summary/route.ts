import {adminActions} from "@/lib/auth/action-grants";
import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

export async function GET() {
  await connection();

  try {
    const permission = await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],adminActions);

    if (!permission.authorized) {
      return NextResponse.json(
        { error: permission.message },
        { status: permission.status }
      );
    }

    const organizationId = permission.organizationId;

    const [
      totalStudents,
      activeStudents,
      activeCourses,
      activeCentres,
      totalAdmissions,
      completedPayments,
      completedRefunds,
    ] = await Promise.all([
      prisma.studentProfile.count({
        where: {
          user: {
            is: {
              branchMemberships: {
                some: {
                  role: "STUDENT",
                  branch: {
                    is: {
                      organizationId,
                    },
                  },
                },
              },
            },
          },
        },
      }),

      prisma.studentProfile.count({
        where: {
          user: {
            is: {
              status: "ACTIVE",
              branchMemberships: {
                some: {
                  role: "STUDENT",
                  status: "ACTIVE",
                  branch: {
                    is: {
                      organizationId,
                      status: "ACTIVE",
                    },
                  },
                },
              },
            },
          },
        },
      }),

      // Courses are organization-wide in the current HSJA schema.
      prisma.course.count({
        where: {
          status: "ACTIVE",
        },
      }),

      prisma.branch.count({
        where: {
          organizationId,
          status: "ACTIVE",
        },
      }),

      prisma.admission.count({
        where: {
          branch: {
            is: {
              organizationId,
            },
          },
        },
      }),

      prisma.payment.aggregate({
        where: {
          status: "COMPLETED",
          admission: {
            is: {
              branch: {
                is: {
                  organizationId,
                },
              },
            },
          },
        },
        _sum: {
          amount: true,
        },
      }),

      prisma.paymentRefund.aggregate({
        where: {
          status: "COMPLETED",
          payment: {
            is: {
              admission: {
                is: {
                  branch: {
                    is: {
                      organizationId,
                    },
                  },
                },
              },
            },
          },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    const grossFeesReceived = Number(completedPayments._sum.amount ?? 0);

    const totalRefunded = Number(completedRefunds._sum.amount ?? 0);

    const netFeesReceived = Math.max(0, grossFeesReceived - totalRefunded);

    return NextResponse.json({
      totalStudents,
      activeStudents,
      activeCourses,
      activeCentres,
      totalAdmissions,
      totalFeesReceived: netFeesReceived,
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);

    return NextResponse.json(
      { error: "Failed to load dashboard summary." },
      { status: 500 }
    );
  }
}

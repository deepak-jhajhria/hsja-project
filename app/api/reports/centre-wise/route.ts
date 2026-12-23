
import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

function isValidDateString(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function getIndiaDate(date: string, endOfDay = false) {
  return new Date(
    `${date}T${
      endOfDay ? "23:59:59.999" : "00:00:00.000"
    }+05:30`
  );
}

export async function GET(request: Request) {
  await connection();

  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ]);

    if (!permission.authorized) {
      return NextResponse.json(
        { error: permission.message },
        { status: permission.status }
      );
    }

    const { searchParams } = new URL(request.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");

    if (
      !from ||
      !to ||
      !isValidDateString(from) ||
      !isValidDateString(to)
    ) {
      return NextResponse.json(
        { error: "Invalid date range." },
        { status: 400 }
      );
    }

    const startDate = getIndiaDate(from);
    const endDate = getIndiaDate(to, true);

    if (startDate > endDate) {
      return NextResponse.json(
        {
          error: "Start date cannot be after end date.",
        },
        { status: 400 }
      );
    }

    const organizationId = permission.organizationId;

    const [branches, payments, refunds] = await Promise.all([
      // Include inactive centres so historical collections
      // are not excluded from the report.
      prisma.branch.findMany({
        where: {
          organizationId,
        },
        select: {
          id: true,
          name: true,
          code: true,
        },
        orderBy: {
          name: "asc",
        },
      }),

      prisma.payment.findMany({
        where: {
          status: "COMPLETED",
          paidAt: {
            gte: startDate,
            lte: endDate,
          },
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
        select: {
          amount: true,
          admission: {
            select: {
              branchId: true,
            },
          },
        },
      }),

      prisma.paymentRefund.findMany({
        where: {
          status: "COMPLETED",
          processedAt: {
            gte: startDate,
            lte: endDate,
          },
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
        select: {
          amount: true,
          payment: {
            select: {
              admission: {
                select: {
                  branchId: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const centreMap = new Map(
      branches.map((branch) => [
        branch.id,
        {
          branchId: branch.id,
          centreName: branch.name,
          centreCode: branch.code,
          totalReceived: 0,
          totalRefunded: 0,
          paymentCount: 0,
          refundCount: 0,
        },
      ])
    );

    for (const payment of payments) {
      const centre = centreMap.get(
        payment.admission.branchId
      );

      if (centre) {
        centre.totalReceived += Number(payment.amount);
        centre.paymentCount += 1;
      }
    }

    for (const refund of refunds) {
      const branchId = refund.payment.admission.branchId;
      const centre = centreMap.get(branchId);

      if (centre) {
        centre.totalRefunded += Number(refund.amount);
        centre.refundCount += 1;
      }
    }

    const centres = Array.from(
      centreMap.values()
    ).map((centre) => ({
      ...centre,
      netCollection:
        centre.totalReceived - centre.totalRefunded,
    }));

    return NextResponse.json({
      from,
      to,
      centres,
      totals: {
        totalReceived: centres.reduce(
          (sum, item) => sum + item.totalReceived,
          0
        ),

        totalRefunded: centres.reduce(
          (sum, item) => sum + item.totalRefunded,
          0
        ),

        netCollection: centres.reduce(
          (sum, item) => sum + item.netCollection,
          0
        ),

        totalPayments: centres.reduce(
          (sum, item) => sum + item.paymentCount,
          0
        ),

        totalRefunds: centres.reduce(
          (sum, item) => sum + item.refundCount,
          0
        ),
      },
    });
  } catch (error) {
    console.error("Centre-wise report error:", error);

    return NextResponse.json(
      {
        error: "Failed to generate centre-wise report.",
      },
      { status: 500 }
    );
  }
}

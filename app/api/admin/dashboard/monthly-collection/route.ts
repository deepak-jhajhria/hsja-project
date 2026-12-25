import {adminActions} from "@/lib/auth/action-grants";
import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const INDIA_TIME_ZONE = "Asia/Kolkata";

function getIndiaYearMonth(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);

  return { year, month };
}

function getIndiaMonthStart(year: number, month: number) {
  return new Date(Date.UTC(year, month - 1, 1) - 330 * 60 * 1000);
}

function getMonthKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;

  return `${year}-${month}`;
}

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

    const now = new Date();
    const current = getIndiaYearMonth(now);

    const firstMonth = new Date(Date.UTC(current.year, current.month - 6, 1));

    const startDate = getIndiaMonthStart(
      firstMonth.getUTCFullYear(),
      firstMonth.getUTCMonth() + 1
    );

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        Date.UTC(current.year, current.month - 6 + index, 1)
      );

      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() + 1;
      const key = `${year}-${String(month).padStart(2, "0")}`;

      return {
        key,
        month: new Intl.DateTimeFormat("en-US", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(date),
        received: 0,
        refunded: 0,
        netCollection: 0,
      };
    });

    const monthMap = new Map(months.map((item) => [item.key, item]));

    const organizationId = permission.organizationId;

    const [payments, refunds] = await Promise.all([
      prisma.payment.findMany({
        where: {
          status: "COMPLETED",
          paidAt: {
            gte: startDate,
            lte: now,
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
          paidAt: true,
        },
      }),

      prisma.paymentRefund.findMany({
        where: {
          status: "COMPLETED",
          processedAt: {
            gte: startDate,
            lte: now,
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
          processedAt: true,
        },
      }),
    ]);

    for (const payment of payments) {
      if (!payment.paidAt) continue;

      const month = monthMap.get(getMonthKey(payment.paidAt));

      if (month) {
        month.received += Number(payment.amount);
      }
    }

    for (const refund of refunds) {
      if (!refund.processedAt) continue;

      const month = monthMap.get(getMonthKey(refund.processedAt));

      if (month) {
        month.refunded += Number(refund.amount);
      }
    }

    for (const month of months) {
      month.netCollection = month.received - month.refunded;
    }

    return NextResponse.json({
      months,
      totals: {
        received: months.reduce((sum, item) => sum + item.received, 0),
        refunded: months.reduce((sum, item) => sum + item.refunded, 0),
        netCollection: months.reduce(
          (sum, item) => sum + item.netCollection,
          0
        ),
      },
    });
  } catch (error) {
    console.error("Monthly collection report error:", error);

    return NextResponse.json(
      { error: "Failed to generate monthly collection report." },
      { status: 500 }
    );
  }
}

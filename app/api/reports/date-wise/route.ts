
import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const dateSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

function getIndiaDate(date: string, endOfDay = false) {
  return new Date(
    `${date}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}+05:30`
  );
}

function isValidDateString(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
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

    const validation = dateSchema.safeParse({
      from: searchParams.get("from"),
      to: searchParams.get("to"),
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Please provide valid start and end dates." },
        { status: 400 }
      );
    }

    const { from, to } = validation.data;

    if (!isValidDateString(from) || !isValidDateString(to)) {
      return NextResponse.json(
        { error: "Invalid calendar date." },
        { status: 400 }
      );
    }

    const startDate = getIndiaDate(from);
    const endDate = getIndiaDate(to, true);

    if (startDate > endDate) {
      return NextResponse.json(
        { error: "Start date cannot be after end date." },
        { status: 400 }
      );
    }

    const organizationId = permission.organizationId;

    const [payments, refunds] = await Promise.all([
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
        },
      }),
    ]);

    const totalReceived = payments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0
    );

    const totalRefunded = refunds.reduce(
      (sum, refund) => sum + Number(refund.amount),
      0
    );

    return NextResponse.json({
      from,
      to,
      totalPayments: payments.length,
      totalRefunds: refunds.length,
      totalReceived,
      totalRefunded,
      netCollection: totalReceived - totalRefunded,
    });
  } catch (error) {
    console.error("Date-wise report error:", error);

    return NextResponse.json(
      { error: "Unable to generate date-wise report." },
      { status: 500 }
    );
  }
}

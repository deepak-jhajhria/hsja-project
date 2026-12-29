import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const refundSchema = z.object({
  paymentId: z.string().uuid(),
  amount: z
    .string()
    .regex(/^\d{1,8}$/, "Refund amount must be a whole rupee amount.")
    .max(8),
  reason: z.string().trim().min(3).max(1000),
});

function toPaise(value: string) {
  const [whole, decimal = ""] = value.split(".");
  return Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
}

export async function POST(request: Request) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"FINANCE");

    if (!permission.authorized) {
      return NextResponse.json(
        { error: permission.message },
        { status: permission.status }
      );
    }

    const body = await request.json();
    const validation = refundSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error:
            validation.error.issues[0]?.message || "Invalid refund details.",
        },
        { status: 400 }
      );
    }

    const data = validation.data;
    const requestedPaise = toPaise(data.amount);

    if (requestedPaise <= 0) {
      return NextResponse.json(
        { error: "Refund amount must be greater than zero." },
        { status: 400 }
      );
    }

    const refund = await prisma.$transaction(
      async (tx) => {
        const payment = await tx.payment.findFirst({
          where: {
            id: data.paymentId,
            admission: {
              branch: {
                organizationId: permission.organizationId,
              },
            },
          },
          include: {
            refunds: true,
          },
        });

        if (!payment) {
          throw new Error("PAYMENT_NOT_FOUND");
        }

        if (payment.status !== "COMPLETED") {
          throw new Error("PAYMENT_NOT_COMPLETED");
        }

        // PENDING and COMPLETED refunds both reserve the amount.
        // REJECTED refunds do not reserve the amount.
        const alreadyReservedPaise = payment.refunds
          .filter((item) => item.status !== "REJECTED")
          .reduce((sum, item) => sum + toPaise(item.amount.toString()), 0);

        const refundablePaise =
          toPaise(payment.amount.toString()) - alreadyReservedPaise;

        if (requestedPaise > refundablePaise) {
          throw new Error("REFUND_LIMIT_EXCEEDED");
        }

        const refundNumber = `HSJA-REF-${new Date().getFullYear()}-${randomUUID()
          .slice(0, 8)
          .toUpperCase()}`;

        const created = await tx.paymentRefund.create({
          data: {
            paymentId: payment.id,
            recordedById: permission.user.id,
            amount: data.amount,
            reason: data.reason,
            status: "PENDING",
            refundNumber,
          },
        });
        await tx.auditLog.create({data:{organizationId:permission.organizationId,actorId:permission.user.id,action:"CREATE_REFUND",entity:"PaymentRefund",entityId:created.id}});
        return created;
      },
      {
        isolationLevel: "Serializable",
      }
    );

    return NextResponse.json(
      {
        message: "Refund request created successfully.",
        refund,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PAYMENT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Payment not found." },
          { status: 404 }
        );
      }

      if (error.message === "PAYMENT_NOT_COMPLETED") {
        return NextResponse.json(
          { error: "Refund is allowed only for completed payments." },
          { status: 400 }
        );
      }

      if (error.message === "REFUND_LIMIT_EXCEEDED") {
        return NextResponse.json(
          { error: "Refund amount exceeds the refundable balance." },
          { status: 400 }
        );
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        { error: "Refund balance changed. Please refresh and try again." },
        { status: 409 }
      );
    }

    console.error("Refund creation error:", error);

    return NextResponse.json(
      { error: "Something went wrong while creating refund request." },
      { status: 500 }
    );
  }
}

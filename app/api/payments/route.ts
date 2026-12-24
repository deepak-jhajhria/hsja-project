import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const paymentSchema = z.object({
  admissionId: z.string().uuid(),
  amount: z.string().regex(/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/, {
    message: "Enter a valid amount with up to 2 decimal places.",
  }),
  method: z.enum([
    "CASH",
    "UPI",
    "BANK_TRANSFER",
    "DEBIT_CARD",
    "CREDIT_CARD",
    "CHEQUE",
  ]),
  status: z.enum(["PENDING", "COMPLETED"]),
  transactionReference: z.string().trim().max(200).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const toPaise = (value: unknown) => Math.round(Number(value) * 100);

export async function POST(request: Request) {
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

    const body: unknown = await request.json();
    const validation = paymentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error:
            validation.error.issues[0]?.message ||
            "Invalid payment details.",
        },
        { status: 400 }
      );
    }

    const data = validation.data;
    const amountInPaise = toPaise(data.amount);

    if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
      return NextResponse.json(
        { error: "Payment amount must be greater than zero." },
        { status: 400 }
      );
    }

    const receiptNumber =
      data.status === "COMPLETED"
        ? `HSJA-PAY-${new Date().getFullYear()}-${randomUUID()
            .slice(0, 8)
            .toUpperCase()}`
        : null;

    const payment = await prisma.$transaction(
      async (tx) => {
 const admission = await tx.admission.findFirst({
  where: {
    id: data.admissionId,
    branch: {
      organizationId: permission.organizationId,
    },
  },
  select: {
    id: true,
    courseFee: true,
    status: true,
    student: {select:{userId:true}},
    payments: {
      select: {
        amount: true,
        status: true,
        refunds: {
          select: {
            amount: true,
            status: true,
          },
        },
      },
    },
  },
});

        if (!admission) throw new Error("ADMISSION_NOT_FOUND");

        if (["CANCELLED", "DROPPED"].includes(admission.status)) {
          throw new Error("ADMISSION_NOT_PAYABLE");
        }

        const completedPayments = admission.payments
          .filter((item) => item.status === "COMPLETED")
          .reduce((sum, item) => sum + toPaise(item.amount), 0);

        const completedRefunds = admission.payments.reduce(
          (sum, item) =>
            sum +
            item.refunds
              .filter((refund) => refund.status === "COMPLETED")
              .reduce(
                (refundSum, refund) => refundSum + toPaise(refund.amount),
                0
              ),
          0
        );

        const balanceInPaise =
          toPaise(admission.courseFee) -
          completedPayments +
          completedRefunds;

        if (amountInPaise > balanceInPaise) {
          throw new Error(`PAYMENT_EXCEEDS_BALANCE:${Math.max(0, balanceInPaise)}`);
        }

        const created = await tx.payment.create({
          data: {
            admissionId: data.admissionId,
            recordedById: permission.user.id,
            amount: data.amount,
            method: data.method,
            status: data.status,
            receiptNumber,
            transactionReference: data.transactionReference || null,
            notes: data.notes || null,
            paidAt: data.status === "COMPLETED" ? new Date() : null,
          },
        });
        await tx.auditLog.create({data:{organizationId:permission.organizationId,actorId:permission.user.id,action:"CREATE_PAYMENT",entity:"Payment",entityId:created.id}});
        if(data.status==="COMPLETED")await tx.notification.create({data:{organizationId:permission.organizationId,userId:admission.student.userId,title:"Payment recorded",body:"A payment has been recorded. View your fees for details."}});
        return created;
      },
      { isolationLevel: "Serializable" }
    );

    return NextResponse.json(
      { message: "Payment recorded successfully.", payment },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ADMISSION_NOT_FOUND") {
        return NextResponse.json(
          { error: "Admission not found." },
          { status: 404 }
        );
      }

      if (error.message === "ADMISSION_NOT_PAYABLE") {
        return NextResponse.json(
          {
            error:
              "Payment cannot be recorded for a cancelled or dropped admission.",
          },
          { status: 400 }
        );
      }

      if (error.message.startsWith("PAYMENT_EXCEEDS_BALANCE:")) {
        const balance = Number(error.message.split(":")[1] || 0) / 100;

        return NextResponse.json(
          {
            error: `Payment amount exceeds remaining balance of ₹${balance.toFixed(2)}.`,
          },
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
        { error: "Payment balance changed. Please refresh and try again." },
        { status: 409 }
      );
    }

    console.error("Payment creation error:", error);

    return NextResponse.json(
      { error: "Something went wrong while recording payment." },
      { status: 500 }
    );
  }
}
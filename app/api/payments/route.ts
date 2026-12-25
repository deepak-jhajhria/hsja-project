import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { checkBranchAccess } from "@/lib/auth/branch-access";
import { normalizeBankReference } from "@/lib/legal-bank-policy";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const paymentSchema = z.object({
  admissionId: z.string().uuid(),
  requestId: z.string().uuid().optional(),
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
    ],"FINANCE");

    const branchAccess = permission.authorized ? null : await checkBranchAccess("BRANCH_ADMIN");
    if (!permission.authorized && !branchAccess) {
      return NextResponse.json(
        { error: permission.message },
        { status: permission.status }
      );
    }

    const actor = permission.authorized ? { organizationId: permission.organizationId, userId: permission.user.id } : { organizationId: branchAccess!.organizationId, userId: branchAccess!.user.id };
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
    if (branchAccess && (data.status !== "PENDING" || !data.requestId)) return NextResponse.json({error:"Branch Admin may only submit pending payment requests with a request ID."},{status:403});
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
      organizationId: actor.organizationId,
      ...(branchAccess ? {id:{in:branchAccess.branchIds},status:"ACTIVE" as const,allowPaymentRequest:true,memberships:{some:{userId:actor.userId,role:"BRANCH_ADMIN" as const,status:"ACTIVE" as const,user:{status:"ACTIVE" as const}}}} : {}),
    },
    ...(branchAccess ? {student:{organizationId:actor.organizationId},status:{in:["CONFIRMED","PENDING"] as ("CONFIRMED"|"PENDING")[]}} : {}),
  },
  select: {
    id: true,
    courseFee: true,
    status: true,
    student: {select:{userId:true,user:{select:{status:true}}}},
    branchId:true,
    batch:{select:{branchId:true}},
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

        if (!admission || (branchAccess && (admission.branchId!==admission.batch.branchId || admission.student.user.status!=="ACTIVE"))) throw new Error("ADMISSION_NOT_FOUND");
        if (branchAccess && data.requestId) {
          const previous=await tx.payment.findUnique({where:{id:data.requestId}});
          if(previous){if(previous.admissionId!==admission.id||previous.recordedById!==actor.userId||toPaise(previous.amount)!==amountInPaise||previous.method!==data.method||previous.transactionReference!==(data.transactionReference||null)||previous.notes!==(data.notes||null))throw new Error("REQUEST_CONFLICT");return previous;}
        }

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

        const pendingReservation = branchAccess ? admission.payments.filter(item=>item.status==="PENDING").reduce((sum,item)=>sum+toPaise(item.amount),0) : 0;
        if (amountInPaise > balanceInPaise - pendingReservation) {
          throw new Error(`PAYMENT_EXCEEDS_BALANCE:${Math.max(0, balanceInPaise - pendingReservation)}`);
        }

        const bankRef=(data.method==="UPI"||data.method==="BANK_TRANSFER")&&data.transactionReference?normalizeBankReference(data.transactionReference):null;
        if(bankRef&&(await tx.bankPaymentClaim.findUnique({where:{confirmedReference:bankRef},select:{id:true}})||await tx.payment.findFirst({where:{admission:{branch:{organizationId:actor.organizationId}},transactionReference:{equals:bankRef,mode:"insensitive"},status:{in:["PENDING","COMPLETED"]}},select:{id:true}})))throw new Error("BANK_REFERENCE_USED");
        const created = await tx.payment.create({
          data: {
            ...(branchAccess && data.requestId ? {id:data.requestId} : {}),
            admissionId: data.admissionId,
            recordedById: actor.userId,
            amount: data.amount,
            method: data.method,
            status: data.status,
            receiptNumber,
            transactionReference: data.transactionReference || null,
            notes: data.notes || null,
            paidAt: data.status === "COMPLETED" ? new Date() : null,
          },
        });
        await tx.auditLog.create({data:{organizationId:actor.organizationId,actorId:actor.userId,action:"CREATE_PAYMENT",entity:"Payment",entityId:created.id}});
        if(data.status==="COMPLETED")await tx.notification.create({data:{organizationId:actor.organizationId,userId:admission.student.userId,title:"Payment recorded",body:"A payment has been recorded. View your fees for details."}});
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
      if (error.message === "BANK_REFERENCE_USED") return NextResponse.json({error:"This UPI reference is already recorded. Review the existing payment."},{status:409});
      if (error.message === "REQUEST_CONFLICT") return NextResponse.json({error:"Request already used for a different payment. Refresh the page."},{status:409});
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
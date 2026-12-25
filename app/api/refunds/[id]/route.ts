import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const updateRefundSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("COMPLETED"),
    referenceNumber: z.string().trim().min(3).max(200),
  }),
  z.object({
    status: z.literal("REJECTED"),
  }),
]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid refund ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validation = updateRefundSchema.safeParse(body);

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

    const result = await prisma.$transaction(
      async (tx) => {
        const claim = await tx.paymentRefund.updateMany({
          where: {
            id,
            status: "PENDING",
            payment: {
              admission: {
                branch: {
                  organizationId: permission.organizationId,
                },
              },
            },
          },
          data:
            data.status === "COMPLETED"
              ? {
                  status: "COMPLETED",
                  referenceNumber: data.referenceNumber,
                  processedAt: new Date(),
                }
              : {
                  status: "REJECTED",
                  processedAt: new Date(),
                },
        });

        if (claim.count === 0) {
          const existing = await tx.paymentRefund.findFirst({
            where: {
              id,
              payment: {
                admission: {
                  branch: {
                    organizationId: permission.organizationId,
                  },
                },
              },
            },
            select: {
              id: true,
            },
          });

          if (!existing) {
            throw new Error("REFUND_NOT_FOUND");
          }

          throw new Error("REFUND_ALREADY_PROCESSED");
        }

        await tx.auditLog.create({data:{organizationId:permission.organizationId,actorId:permission.user.id,action:`REFUND_${data.status}`,entity:"PaymentRefund",entityId:id}});
        return tx.paymentRefund.findFirst({
          where: {
            id,
            payment: {
              admission: {
                branch: {
                  organizationId: permission.organizationId,
                },
              },
            },
          },
        });
      },
      {
        isolationLevel: "Serializable",
      }
    );

    return NextResponse.json({
      message:
        data.status === "COMPLETED"
          ? "Refund completed successfully."
          : "Refund request rejected successfully.",
      refund: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "REFUND_NOT_FOUND") {
        return NextResponse.json(
          { error: "Refund request not found." },
          { status: 404 }
        );
      }

      if (error.message === "REFUND_ALREADY_PROCESSED") {
        return NextResponse.json(
          { error: "This refund has already been processed." },
          { status: 409 }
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
        { error: "Refund status changed. Please refresh and try again." },
        { status: 409 }
      );
    }

    console.error("Refund update error:", error);

    return NextResponse.json(
      { error: "Something went wrong while updating refund." },
      { status: 500 }
    );
  }
}

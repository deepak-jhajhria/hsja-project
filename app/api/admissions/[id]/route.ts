import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const admissionSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "DROPPED"]),
  remarks: z.string().trim().max(1000).optional().nullable(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid admission ID." },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();
    const validation = admissionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error:
            validation.error.issues[0]?.message || "Invalid admission details.",
        },
        { status: 400 }
      );
    }

    const { status, remarks } = validation.data;

    const result = await prisma.$transaction(async (tx) => {
      const existingAdmission = await tx.admission.findFirst({
        where: {
          id,
          branch: {
            organizationId: permission.organizationId,
          },
        },
        select: {
          id: true,
          branchId: true,
          student: {
            select: {
              userId: true,
            },
          },
        },
      });

      if (!existingAdmission) {
        throw new Error("ADMISSION_NOT_FOUND");
      }

      if (status === "CONFIRMED") {
        const membership = await tx.branchMembership.findUnique({
          where: {
            branchId_userId: {
              branchId: existingAdmission.branchId,
              userId: existingAdmission.student.userId,
            },
          },
        });

        if (membership && membership.role !== "STUDENT") {
          throw new Error("MEMBERSHIP_ROLE_CONFLICT");
        }
      }

      const updatedAdmission = await tx.admission.update({
        where: { id },
        data: {
          status,
          remarks: remarks?.trim() || null,
        },
        include: {
          student: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  phone: true,
                  status: true,
                },
              },
            },
          },
          batch: { include: { course: true } },
          branch: true,
        },
      });

      if (status === "CONFIRMED") {
        await tx.branchMembership.upsert({
          where: {
            branchId_userId: {
              branchId: existingAdmission.branchId,
              userId: existingAdmission.student.userId,
            },
          },
          create: {
            branchId: existingAdmission.branchId,
            userId: existingAdmission.student.userId,
            role: "STUDENT",
          },
          update: {},
        });
      }

      return updatedAdmission;
    });

    return NextResponse.json({
      message: "Admission updated successfully!",
      admission: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ADMISSION_NOT_FOUND") {
        return NextResponse.json(
          { error: "Admission not found." },
          { status: 404 }
        );
      }

      if (error.message === "MEMBERSHIP_ROLE_CONFLICT") {
        return NextResponse.json(
          {
            error:
              "This user already has another role in this training centre.",
          },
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
        { error: "Admission changed concurrently. Please try again." },
        { status: 409 }
      );
    }

    console.error("Admission update error:", error);

    return NextResponse.json(
      { error: "Something went wrong while updating admission." },
      { status: 500 }
    );
  }
}

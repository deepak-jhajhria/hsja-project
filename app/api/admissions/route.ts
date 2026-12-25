import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const admissionSchema = z.object({
  studentId: z.string().uuid("Invalid student ID"),
  batchId: z.string().uuid("Invalid batch ID"),
  remarks: z.string().trim().max(1000).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"EDUCATION");

    if (!permission.authorized) {
      return NextResponse.json(
        { error: permission.message },
        { status: permission.status }
      );
    }

    const body: unknown = await request.json();
    const validation = admissionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: validation.error.issues[0]?.message || "Invalid data",
        },
        { status: 400 }
      );
    }

    const { studentId, batchId, remarks } = validation.data;
    const admissionNumber = `HSJA-ADM-${new Date().getFullYear()}-${randomUUID()
      .replace(/-/g, "")
      .slice(0, 8)
      .toUpperCase()}`;

    const admission = await prisma.$transaction(
      async (tx) => {
        const student = await tx.studentProfile.findFirst({
          where: { id: studentId, organizationId: permission.organizationId },
          select: {
            id: true,
            user: { select: { status: true } },
          },
        });

        if (!student || student.user.status !== "ACTIVE") {
          throw new Error("ACTIVE_STUDENT_NOT_FOUND");
        }

        const batch = await tx.batch.findFirst({
          where: {
            id: batchId,
            branch: {
              organizationId: permission.organizationId,
            },
          },
          include: {
            course: true,
            branch: true,
          },
        });

        if (!batch) throw new Error("BATCH_NOT_FOUND");

        if (!["UPCOMING", "RUNNING"].includes(batch.status)) {
          throw new Error("BATCH_NOT_ACCEPTING_ADMISSIONS");
        }

        if (batch.course.status !== "ACTIVE") {
          throw new Error("COURSE_INACTIVE");
        }

        if (batch.branch.status !== "ACTIVE") {
          throw new Error("BRANCH_INACTIVE");
        }

        if (batch.capacity !== null) {
          const currentAdmissions = await tx.admission.count({
            where: {
              batchId: batch.id,
              status: { in: ["PENDING", "CONFIRMED"] },
            },
          });

          if (currentAdmissions >= batch.capacity) {
            throw new Error("BATCH_FULL");
          }
        }

        const created = await tx.admission.create({
          data: {
            admissionNumber,
            studentId: student.id,
            batchId: batch.id,
            branchId: batch.branchId,
            courseFee: batch.course.fees,
            remarks: remarks || null,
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
        await tx.auditLog.create({data:{organizationId:permission.organizationId,actorId:permission.user.id,action:"CREATE_ADMISSION",entity:"Admission",entityId:created.id}});
        return created;
      },
      { isolationLevel: "Serializable" }
    );

    return NextResponse.json(
      { message: "Admission created successfully.", admission },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      const knownErrors: Record<string, { message: string; status: number }> = {
        ACTIVE_STUDENT_NOT_FOUND: {
          message: "Active student not found.",
          status: 404,
        },
        BATCH_NOT_FOUND: { message: "Batch not found.", status: 404 },
        BATCH_NOT_ACCEPTING_ADMISSIONS: {
          message: "This batch is not accepting admissions.",
          status: 400,
        },
        COURSE_INACTIVE: {
          message: "This course is not active.",
          status: 400,
        },
        BRANCH_INACTIVE: {
          message: "This training centre is inactive.",
          status: 400,
        },
        BATCH_FULL: { message: "This batch is full.", status: 409 },
      };

      const known = knownErrors[error.message];

      if (known) {
        return NextResponse.json(
          { error: known.message },
          { status: known.status }
        );
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Duplicate admission number. Please try again." },
        { status: 409 }
      );
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        { error: "Admission capacity changed. Please try again." },
        { status: 409 }
      );
    }

    console.error("Admission creation error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

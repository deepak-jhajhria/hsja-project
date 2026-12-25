import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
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

const updateBatchSchema = z.object({
  name: z.string().trim().min(2).max(150),
  code: z.string().trim().min(2).max(50),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  capacity: z.number().int().positive().nullable(),
  status: z.enum(["UPCOMING", "RUNNING", "COMPLETED", "CANCELLED"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json({ error: "Invalid batch ID." }, { status: 400 });
    }

    const body = await request.json();
    const validation = updateBatchSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: validation.error.issues[0]?.message || "Invalid data",
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    if (!isValidDateString(data.startDate)) {
      return NextResponse.json(
        { error: "Invalid start calendar date." },
        { status: 400 }
      );
    }

    if (data.endDate && !isValidDateString(data.endDate)) {
      return NextResponse.json(
        { error: "Invalid end calendar date." },
        { status: 400 }
      );
    }

    const startDate = new Date(`${data.startDate}T00:00:00.000Z`);
    const endDate = data.endDate
      ? new Date(`${data.endDate}T00:00:00.000Z`)
      : null;

    if (endDate && endDate < startDate) {
      return NextResponse.json(
        { error: "End date cannot be before start date." },
        { status: 400 }
      );
    }

    const batch = await prisma.$transaction(
      async (tx) => {
        const existingBatch = await tx.batch.findFirst({
          where: {
            id,
            branch: {
              organizationId: permission.organizationId,
            },
          },
          select: {
            id: true,
          },
        });

        if (!existingBatch) {
          throw new Error("BATCH_NOT_FOUND");
        }

        const admissionCount = await tx.admission.count({
          where: {
            batchId: id,
            status: {
              in: ["PENDING", "CONFIRMED"],
            },
          },
        });

        if (data.capacity !== null && data.capacity < admissionCount) {
          throw new Error("CAPACITY_TOO_LOW");
        }

        return tx.batch.update({
          where: { id },
          data: {
            name: data.name,
            code: data.code.toUpperCase(),
            startDate,
            endDate,
            capacity: data.capacity,
            status: data.status,
          },
          include: {
            course: true,
            branch: true,
          },
        });
      },
      {
        isolationLevel: "Serializable",
      }
    );

    return NextResponse.json({
      message: "Batch updated successfully.",
      batch,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "BATCH_NOT_FOUND") {
        return NextResponse.json(
          { error: "Batch not found." },
          { status: 404 }
        );
      }

      if (error.message === "CAPACITY_TOO_LOW") {
        return NextResponse.json(
          { error: "Capacity cannot be less than current admissions." },
          { status: 400 }
        );
      }
    }

    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "P2002") {
        return NextResponse.json(
          { error: "This batch code already exists." },
          { status: 409 }
        );
      }

      if (error.code === "P2025") {
        return NextResponse.json(
          { error: "Batch not found." },
          { status: 404 }
        );
      }

      if (error.code === "P2034") {
        return NextResponse.json(
          { error: "Batch changed during this request. Please try again." },
          { status: 409 }
        );
      }
    }

    console.error("Batch update error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

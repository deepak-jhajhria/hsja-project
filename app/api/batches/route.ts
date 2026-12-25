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

const batchSchema = z.object({
  courseId: z.string().uuid("Invalid course"),
  branchId: z.string().uuid("Invalid training centre"),
  name: z.string().trim().min(2, "Batch name is required").max(150),
  code: z.string().trim().min(2, "Batch code is required").max(50),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid start date"),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid end date")
    .nullable()
    .optional(),
  capacity: z.number().int().positive().nullable().optional(),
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

    const body = await request.json();
    const validation = batchSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0]?.message || "Invalid data" },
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

    const [course, branch] = await Promise.all([
      prisma.course.findFirst({
        where: {
          id: data.courseId,
          status: "ACTIVE",
        },
        select: {
          id: true,
        },
      }),

      prisma.branch.findFirst({
        where: {
          id: data.branchId,
          organizationId: permission.organizationId,
          status: "ACTIVE",
        },
        select: {
          id: true,
        },
      }),
    ]);

    if (!course) {
      return NextResponse.json(
        { error: "Active course not found." },
        { status: 404 }
      );
    }

    if (!branch) {
      return NextResponse.json(
        { error: "Active training centre not found." },
        { status: 404 }
      );
    }

    const batch = await prisma.batch.create({
      data: {
        courseId: course.id,
        branchId: branch.id,
        name: data.name,
        code: data.code.toUpperCase(),
        startDate,
        endDate,
        capacity: data.capacity ?? null,
        status: "UPCOMING",
      },
      include: {
        course: true,
        branch: true,
      },
    });

    return NextResponse.json(
      {
        message: "Batch created successfully.",
        batch,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Batch creation error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "This batch code already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

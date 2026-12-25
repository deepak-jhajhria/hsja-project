
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const updateCourseSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    code: z.string().trim().min(2).max(30).optional(),
    categoryId: z.string().uuid().optional(),
    description: z.string().optional(),
    syllabus: z.string().optional(),

    // Course Requirements
    prerequisites: z.string().optional(),
    learningOutcomes: z.string().optional(),

    // SEO Settings
    metaTitle: z.string().trim().max(200).optional(),
    metaDescription: z.string().trim().max(500).optional(),

    // Social Sharing / Open Graph
    ogTitle: z.string().trim().max(200).optional(),
    ogDescription: z.string().trim().max(500).optional(),
    ogImageUrl: z.string().trim().url().optional().or(z.literal("")),

    durationMonths: z.number().int().positive().optional(),
    fees: z.number().nonnegative().optional(),
    status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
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
        { success: false, message: permission.message },
        { status: permission.status }
      );
    }

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "Invalid course ID" },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();
    const validation = updateCourseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid course information",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const course = await prisma.course.update({
      where: { id },
      data: validation.data,
    });

    return NextResponse.json({
      success: true,
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Course not found" },
        { status: 404 }
      );
    }

    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "Course code already exists" },
        { status: 409 }
      );
    }

    console.error("Course update error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update course" },
      { status: 500 }
    );
  }
}

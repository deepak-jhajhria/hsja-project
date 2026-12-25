
import { NextRequest, NextResponse } from "next/server";
import { checkApiPermission } from "@/lib/auth/api-permissions";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const courseSchema = z.object({
  name: z.string().trim().min(2).max(150),
  code: z.string().trim().min(2).max(30),
  categoryId: z.string().uuid(),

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

  durationMonths: z.number().int().positive(),
  fees: z.number().nonnegative(),
});

export async function POST(request: NextRequest) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"EDUCATION");

    if (!permission.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: permission.message,
        },
        { status: permission.status }
      );
    }

    const body: unknown = await request.json();
    const validation = courseSchema.safeParse(body);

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

    const data = validation.data;

    const course = await prisma.course.create({
      data: {
        name: data.name,
        code: data.code,
        categoryId: data.categoryId,
        description: data.description,
        syllabus: data.syllabus,

        // Course Requirements
        prerequisites: data.prerequisites || null,
        learningOutcomes: data.learningOutcomes || null,

        // SEO Settings
        metaTitle: data.metaTitle || null,
        metaDescription: data.metaDescription || null,

        // Social Sharing
        ogTitle: data.ogTitle || null,
        ogDescription: data.ogDescription || null,
        ogImageUrl: data.ogImageUrl || null,

        durationMonths: data.durationMonths,
        fees: data.fees,
        status: "DRAFT",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Course created successfully",
        course,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Course creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create course",
      },
      { status: 500 }
    );
  }
}

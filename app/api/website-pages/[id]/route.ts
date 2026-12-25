
import { NextRequest, NextResponse } from "next/server";
import { reservedSlugs } from "@/lib/reserved-slugs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const pageSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(150)
    .regex(/^[a-z0-9-]+$/).refine(v=>!reservedSlugs.has(v),"Reserved route"),
  content: z
    .string()
    .trim()
    .min(1)
    .max(500_000, "Page content is too large"),
  metaTitle: z.string().trim().max(200).nullable().optional(),
  metaDescription: z.string().trim().max(500).nullable().optional(),
  isPublished: z.boolean(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"WEBSITE");

    if (!permission.authorized) {
      return NextResponse.json(
        { success: false, message: permission.message },
        { status: permission.status }
      );
    }

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid page ID",
        },
        { status: 400 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request body",
        },
        { status: 400 }
      );
    }

    const validation = pageSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid website page information",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    const existingPage = await prisma.websitePage.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        publishedAt: true,
      },
    });

    if (!existingPage) {
      return NextResponse.json(
        {
          success: false,
          message: "Website page not found",
        },
        { status: 404 }
      );
    }

    const page = await prisma.websitePage.update({
      where: {
        id,
      },
      data: {
        title: data.title,
        slug: data.slug,
        content: data.content,
        metaTitle: data.metaTitle || null,
        metaDescription: data.metaDescription || null,
        isPublished: data.isPublished,
        publishedAt: data.isPublished
          ? existingPage.publishedAt ?? new Date()
          : null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Website page updated successfully",
      page,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error
    ) {
      if (error.code === "P2002") {
        return NextResponse.json(
          {
            success: false,
            message: "This page slug already exists",
          },
          { status: 409 }
        );
      }

      if (error.code === "P2025") {
        return NextResponse.json(
          {
            success: false,
            message: "Website page not found",
          },
          { status: 404 }
        );
      }
    }

    console.error("Website page update error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update website page",
      },
      { status: 500 }
    );
  }
}

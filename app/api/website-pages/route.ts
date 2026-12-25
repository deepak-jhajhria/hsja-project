
import { NextRequest, NextResponse } from "next/server";
import { reservedSlugs } from "@/lib/reserved-slugs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const pageSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .max(150)
    .regex(
      /^[a-z0-9-]+$/,
      "Use lowercase letters, numbers and hyphens"
    ).refine(v=>!reservedSlugs.has(v),"Reserved route"),
  content: z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(500_000, "Page content is too large"),
  metaTitle: z.string().trim().max(200).optional().nullable(),
  metaDescription: z.string().trim().max(500).optional().nullable(),
  isPublished: z.boolean().default(false),
});

export async function GET() {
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

    const pages = await prisma.websitePage.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      pages,
    });
  } catch (error) {
    console.error("Website pages fetch error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch website pages",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const page = await prisma.websitePage.create({
      data: {
        title: data.title,
        slug: data.slug,
        content: data.content,
        metaTitle: data.metaTitle || null,
        metaDescription: data.metaDescription || null,
        isPublished: data.isPublished,
        publishedAt: data.isPublished ? new Date() : null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Website page created successfully",
        page,
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This page slug already exists",
        },
        { status: 409 }
      );
    }

    console.error("Website page creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create website page",
      },
      { status: 500 }
    );
  }
}

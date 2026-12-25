
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const newsSchema = z.object({
    title: z.string().trim().min(3).max(200),
    slug: z
        .string()
        .trim()
        .min(3)
        .max(200)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format"),
    excerpt: z.string().trim().max(1000).optional().nullable(),
    content: z.string().trim().min(1, "News content is required"),
    featuredImageUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
    metaTitle: z.string().trim().max(200).optional().nullable(),
    metaDescription: z.string().trim().max(500).optional().nullable(),
    isPublished: z.boolean(),
});

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const permission = await checkApiPermission([
        "SUPER_ADMIN",
        "CENTRAL_ADMIN",
    ],"WEBSITE");

    if (!permission.authorized) {
        return NextResponse.json(
            { message: permission.message },
            { status: permission.status }
        );
    }

    try {
        const { id } = await params;

        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return NextResponse.json(
                { message: "Invalid news ID" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const validation = newsSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message:
                        validation.error.issues[0]?.message ||
                        "Invalid news data",
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        const existingNews = await prisma.news.findUnique({
            where: { id },
        });

        if (!existingNews || existingNews.isArchived) {
            return NextResponse.json(
                { message: "News not found" },
                { status: 404 }
            );
        }

        const duplicateSlug = await prisma.news.findFirst({
            where: {
                slug: data.slug,
                NOT: { id },
            },
        });

        if (duplicateSlug) {
            return NextResponse.json(
                { message: "This news slug already exists" },
                { status: 409 }
            );
        }

        const news = await prisma.news.update({
            where: { id },
            data: {
                title: data.title,
                slug: data.slug,
                excerpt: data.excerpt || null,
                content: data.content,
                featuredImageUrl: data.featuredImageUrl || null,
                metaTitle: data.metaTitle || null,
                metaDescription: data.metaDescription || null,
                isPublished: data.isPublished,
                publishedAt: data.isPublished
                    ? existingNews.publishedAt ?? new Date()
                    : null,
            },
        });

        return NextResponse.json({
            message: "News updated successfully",
            news,
        });
    } catch (error) {
        console.error("News update error:", error);

        return NextResponse.json(
            { message: "Failed to update news" },
            { status: 500 }
        );
    }
}

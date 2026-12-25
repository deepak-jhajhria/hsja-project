
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const newsSchema = z.object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
    slug: z
        .string()
        .trim()
        .min(3, "Slug must be at least 3 characters")
        .max(200)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format"),
    excerpt: z.string().trim().max(1000).optional().nullable(),
    content: z.string().trim().min(1, "News content is required"),
    featuredImageUrl: z.string().trim().url().optional().or(z.literal("")).nullable(),
    metaTitle: z.string().trim().max(200).optional().nullable(),
    metaDescription: z.string().trim().max(500).optional().nullable(),
    isPublished: z.boolean().default(false),
});

export async function GET() {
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
        const news = await prisma.news.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(news);
    } catch (error) {
        console.error("News fetch error:", error);

        return NextResponse.json(
            { message: "Failed to fetch news" },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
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
        const body = await request.json();
        const validation = newsSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: validation.error.issues[0]?.message || "Invalid news data",
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        const existingNews = await prisma.news.findUnique({
            where: {
                slug: data.slug,
            },
        });

        if (existingNews) {
            return NextResponse.json(
                { message: "This news slug already exists" },
                { status: 409 }
            );
        }

        const news = await prisma.news.create({
            data: {
                title: data.title,
                slug: data.slug,
                excerpt: data.excerpt || null,
                content: data.content,
                featuredImageUrl: data.featuredImageUrl || null,
                metaTitle: data.metaTitle || null,
                metaDescription: data.metaDescription || null,
                isPublished: data.isPublished,
                publishedAt: data.isPublished ? new Date() : null,
            },
        });

        return NextResponse.json(
            {
                message: "News created successfully",
                news,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("News creation error:", error);

        return NextResponse.json(
            { message: "Failed to create news" },
            { status: 500 }
        );
    }
}

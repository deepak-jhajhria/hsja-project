
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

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

        if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
        ) {
            return NextResponse.json(
                { message: "Invalid news ID" },
                { status: 400 }
            );
        }

        const existingNews = await prisma.news.findUnique({
            where: { id },
        });

        if (!existingNews || !existingNews.isArchived) {
            return NextResponse.json(
                { message: "Archived news not found" },
                { status: 404 }
            );
        }

        const news = await prisma.news.update({
            where: { id },
            data: {
                isArchived: false,
                isPublished: false,
                publishedAt: null,
            },
        });

        return NextResponse.json({
            message: "News restored successfully as Draft",
            news,
        });
    } catch (error) {
        console.error("News restore error:", error);

        return NextResponse.json(
            { message: "Failed to restore news" },
            { status: 500 }
        );
    }
}

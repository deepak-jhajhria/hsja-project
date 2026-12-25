
import { NextResponse } from "next/server";
import { checkApiPermission } from "@/lib/auth/api-permissions";
import { prisma } from "@/lib/prisma";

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
                { message: "Invalid page ID" },
                { status: 400 }
            );
        }

        const existingPage = await prisma.websitePage.findUnique({
            where: { id },
            select: {
                id: true,
                isArchived: true,
            },
        });

        if (!existingPage) {
            return NextResponse.json(
                { message: "Website page not found" },
                { status: 404 }
            );
        }

        if (!existingPage.isArchived) {
            return NextResponse.json(
                { message: "Page is not archived" },
                { status: 400 }
            );
        }

        const page = await prisma.websitePage.update({
            where: { id },
            data: {
                isArchived: false,
            },
        });

        return NextResponse.json({
            message: "Website page restored successfully",
            page,
        });
    } catch (error) {
        console.error("Website page restore error:", error);

        return NextResponse.json(
            { message: "Failed to restore website page" },
            { status: 500 }
        );
    }
}

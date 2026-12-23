import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

export async function GET() {
  const permission = await checkApiPermission([
    "SUPER_ADMIN",
    "CENTRAL_ADMIN",
  ]);

  if (!permission.authorized) {
    return NextResponse.json(
      { success: false, message: permission.message },
      {
        status: permission.status,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json(
      {
        success: true,
        message: "Neon database connected successfully!",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Database connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
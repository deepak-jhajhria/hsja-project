import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

export async function GET(request: Request) {
  await connection();

  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ]);

    if (!permission.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: permission.message,
        },
        { status: permission.status }
      );
    }
    const requests = await prisma.studentEmailChangeRequest.findMany({
      where: {
        status: "PENDING",
      },
      orderBy: {
        createdAt: "asc",
      },
      select: {
        id: true,
        newEmail: true,
        status: true,
        verifiedAt: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            studentProfile: {
              select: {
                admissionNo: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      requests,
    });
  } catch (error) {
    console.error("GET_EMAIL_CHANGE_REQUESTS_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load email change requests.",
      },
      { status: 500 }
    );
  }
}

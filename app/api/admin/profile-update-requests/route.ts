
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
        { message: permission.message },
        { status: permission.status }
      );
    }

    const requests =
      await prisma.studentProfileUpdateRequest.findMany({
        orderBy: {
          createdAt: "desc",
        },
        include: {
          student: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              studentProfile: {
                select: {
                  admissionNo: true,
                  dateOfBirth: true,
                  gender: true,
                  fatherName: true,
                  motherName: true,
                  address: true,
                  city: true,
                  district: true,
                  state: true,
                  postalCode: true,
                  qualification: true,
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
    console.error("Admin profile requests error:", error);

    return NextResponse.json(
      {
        message: "Unable to load profile update requests.",
      },
      { status: 500 }
    );
  }
}

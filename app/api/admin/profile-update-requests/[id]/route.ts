import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const reviewSchema = z
  .object({
    action: z.enum(["APPROVE", "REJECT"]),
    adminRemarks: z.string().trim().max(1000).optional().nullable(),
  })
  .strict();

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"STUDENTS");

    if (!permission.authorized) {
      return NextResponse.json(
        { message: permission.message },
        { status: permission.status }
      );
    }

    const { id } = await context.params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid profile request ID." },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();
    const validation = reviewSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: validation.error.issues[0]?.message || "Invalid action.",
        },
        { status: 400 }
      );
    }

    const { action } = validation.data;
    const adminRemarks = validation.data.adminRemarks?.trim() || null;

    if (action === "REJECT" && !adminRemarks) {
      return NextResponse.json(
        { message: "Rejection reason is required." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const updateRequest = await tx.studentProfileUpdateRequest.findFirst({
        where: {
          id,
          student: {
            studentProfile: { organizationId: permission.organizationId },
          },
        },
      });

      if (!updateRequest) {
        throw new Error("REQUEST_NOT_FOUND");
      }

      if (updateRequest.status !== "PENDING") {
        throw new Error("REQUEST_ALREADY_REVIEWED");
      }

      const claimed = await tx.studentProfileUpdateRequest.updateMany({
        where: { id, status: "PENDING" },
        data: {
          status: action === "APPROVE" ? "APPROVED" : "REJECTED",
          reviewedById: permission.user.id,
          reviewedAt: new Date(),
          adminRemarks,
        },
      });

      if (claimed.count !== 1) {
        throw new Error("REQUEST_ALREADY_REVIEWED");
      }

      if (action === "APPROVE") {
        const userData: { name?: string; phone?: string } = {};

        if (updateRequest.name !== null) {
          userData.name = updateRequest.name;
        }

        if (updateRequest.phone !== null) {
          userData.phone = updateRequest.phone;
        }

        if (Object.keys(userData).length > 0) {
          await tx.user.update({
            where: { id: updateRequest.studentId },
            data: userData,
          });
        }

        // Null fields are preserved instead of accidentally clearing
        // existing student information.

        const profileData: {
          dateOfBirth?: Date;
          gender?: string;
          fatherName?: string;
          motherName?: string;
          address?: string;
          city?: string;
          district?: string;
          state?: string;
          postalCode?: string;
          qualification?: string;
        } = {};

        if (updateRequest.dateOfBirth !== null) {
          profileData.dateOfBirth = updateRequest.dateOfBirth;
        }

        if (updateRequest.gender !== null) {
          profileData.gender = updateRequest.gender;
        }

        if (updateRequest.fatherName !== null) {
          profileData.fatherName = updateRequest.fatherName;
        }

        if (updateRequest.motherName !== null) {
          profileData.motherName = updateRequest.motherName;
        }

        if (updateRequest.address !== null) {
          profileData.address = updateRequest.address;
        }

        if (updateRequest.city !== null) {
          profileData.city = updateRequest.city;
        }

        if (updateRequest.district !== null) {
          profileData.district = updateRequest.district;
        }

        if (updateRequest.state !== null) {
          profileData.state = updateRequest.state;
        }

        if (updateRequest.postalCode !== null) {
          profileData.postalCode = updateRequest.postalCode;
        }

        if (updateRequest.qualification !== null) {
          profileData.qualification = updateRequest.qualification;
        }

        if (Object.keys(profileData).length > 0) {
          await tx.studentProfile.update({
            where: { userId: updateRequest.studentId },
            data: profileData,
          });
        }
      }

      return tx.studentProfileUpdateRequest.findUnique({
        where: { id },
      });
    });

    return NextResponse.json({
      success: true,
      message:
        action === "APPROVE"
          ? "Profile update request approved successfully."
          : "Profile update request rejected successfully.",
      request: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "REQUEST_NOT_FOUND") {
        return NextResponse.json(
          { message: "Request not found." },
          { status: 404 }
        );
      }

      if (error.message === "REQUEST_ALREADY_REVIEWED") {
        return NextResponse.json(
          { message: "This request has already been reviewed." },
          { status: 409 }
        );
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          message:
            "This email or phone number is already registered to another account.",
        },
        { status: 409 }
      );
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        {
          message:
            "This request was processed concurrently. Refresh and check its status.",
        },
        { status: 409 }
      );
    }

    console.error("Profile request review error:", error);

    return NextResponse.json(
      { message: "Unable to process profile update request." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const staffSchema = z.object({
  name: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(20).optional(),
  branchId: z.string().uuid(),
  role: z.enum(["TEACHER", "BRANCH_ADMIN", "STAFF"]),
});

export async function POST(request: NextRequest) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"STAFF");

    if (!permission.authorized) {
      return NextResponse.json(
        { success: false, message: permission.message },
        { status: permission.status }
      );
    }

    const body = await request.json();
    const validation = staffSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            validation.error.issues[0]?.message || "Invalid staff details.",
        },
        { status: 400 }
      );
    }

    const data = validation.data;
    const email = data.email.toLowerCase();
    const phone = data.phone?.trim() || null;

    if (phone && !/^(?:\+91[- ]?)?[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid Indian mobile number.",
        },
        { status: 400 }
      );
    }

    const branch = await prisma.branch.findFirst({
      where: {
        id: data.branchId,
        organizationId: permission.organizationId,
        status: "ACTIVE",
      },
      select: {
        id: true,
      },
    });

    if (!branch) {
      return NextResponse.json(
        {
          success: false,
          message: "Training centre not found or inactive.",
        },
        { status: 404 }
      );
    }

    const staff = await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.findUnique({
        where: { email },
      });

      if (existingUser && existingUser.status !== "ACTIVE") {
        throw new Error("USER_ACCOUNT_INACTIVE");
      }

      // Prevent assigning an existing student as staff.
      if (existingUser) {
        const existingMembership = await tx.branchMembership.findUnique({
          where: {
            branchId_userId: {
              branchId: data.branchId,
              userId: existingUser.id,
            },
          },
          select: {
            role: true,
            status: true,
          },
        });

        if (existingMembership?.role === "STUDENT") {
          throw new Error("STUDENT_MEMBERSHIP_CONFLICT");
        }

        // Do not silently reactivate or overwrite existing staff.
        if (existingMembership) {
          throw new Error("STAFF_MEMBERSHIP_ALREADY_EXISTS");
        }
      }

      if (phone) {
        const phoneOwner = await tx.user.findUnique({
          where: { phone },
          select: { id: true },
        });

        if (phoneOwner && phoneOwner.id !== existingUser?.id) {
          throw new Error("PHONE_ALREADY_EXISTS");
        }
      }

      const user = existingUser
        ? await tx.user.update({
            where: { id: existingUser.id },
            data: {
              name: data.name,
              ...(phone ? { phone } : {}),
            },
          })
        : await tx.user.create({
            data: {
              name: data.name,
              email,
              phone,
            },
          });

      // Create a new membership only.
      // Existing memberships must be managed through Edit Staff.
      const membership = await tx.branchMembership.create({
        data: {
          branchId: data.branchId,
          userId: user.id,
          role: data.role,
          status: "ACTIVE",
        },
        select: {
          id: true,
          branchId: true,
          role: true,
          status: true,
        },
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        membership,
      };
    });

    return NextResponse.json(
      {
        success: true,
        message: "Staff added successfully.",
        staff,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PHONE_ALREADY_EXISTS") {
        return NextResponse.json(
          {
            success: false,
            message: "This phone number is already registered.",
          },
          { status: 409 }
        );
      }

      if (error.message === "USER_ACCOUNT_INACTIVE") {
        return NextResponse.json(
          {
            success: false,
            message:
              "This user's overall account is inactive. Reactivate the account separately before assigning staff access.",
          },
          { status: 409 }
        );
      }

      if (error.message === "STUDENT_MEMBERSHIP_CONFLICT") {
        return NextResponse.json(
          {
            success: false,
            message:
              "This user is already registered as a student in this training centre.",
          },
          { status: 409 }
        );
      }

      if (error.message === "STAFF_MEMBERSHIP_ALREADY_EXISTS") {
        return NextResponse.json(
          {
            success: false,
            message:
              "This staff member is already assigned to this training centre. Use Edit Staff to update or reactivate the membership.",
          },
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
          success: false,
          message:
            "This staff member is already assigned to this training centre.",
        },
        { status: 409 }
      );
    }

    console.error("Add staff error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to add staff.",
      },
      { status: 500 }
    );
  }
}

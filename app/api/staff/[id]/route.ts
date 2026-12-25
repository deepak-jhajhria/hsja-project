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
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "Invalid staff ID." },
        { status: 400 }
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

    const membership = await prisma.branchMembership.findFirst({
      where: {
        id,
        branch: {
          organizationId: permission.organizationId,
        },
      },
      include: {
        branch: {
          select: {
            organizationId: true,
          },
        },
      },
    });

    if (!membership || !["TEACHER", "BRANCH_ADMIN", "STAFF"].includes(membership.role)) {
      return NextResponse.json(
        { success: false, message: "Staff record not found." },
        { status: 404 }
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
        status: true,
        organizationId: true,
      },
    });

    if (
      !branch ||
      branch.status !== "ACTIVE" ||
      branch.organizationId !== membership.branch.organizationId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select an active training centre.",
        },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.user.findFirst({
      where: {
        email,
        NOT: { id: membership.userId },
      },
      select: { id: true },
    });

    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: "This email is already in use." },
        { status: 409 }
      );
    }

    if (phone) {
      const existingPhone = await prisma.user.findFirst({
        where: {
          phone,
          NOT: { id: membership.userId },
        },
        select: { id: true },
      });

      if (existingPhone) {
        return NextResponse.json(
          { success: false, message: "This phone number is already in use." },
          { status: 409 }
        );
      }
    }

    const updatedMembership = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        // Check at write time in case profile sync linked the account during this edit.
        where: {
          id: membership.userId,
          OR: [{ authUserId: null }, { email: { equals: email, mode: "insensitive" } }],
        },
        data: {
          name: data.name,
          email,
          phone,
          // Do not update User.status here.
          // It controls the whole account, not this branch.
        },
      });

      return tx.branchMembership.update({
        where: { id },
        data: {
          branchId: data.branchId,
          role: data.role,
          status: data.status,
        },
        select: {
          id: true,
          branchId: true,
          role: true,
          status: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Staff updated successfully.",
      membership: updatedMembership,
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2025") {
      return NextResponse.json(
        { success: false, message: "Refresh the staff record. A linked sign-in email can only be changed through verified account support." },
        { status: 409 }
      );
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
          message: "This staff member already has a membership in that branch.",
        },
        { status: 409 }
      );
    }

    console.error("Staff update error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update staff." },
      { status: 500 }
    );
  }
}

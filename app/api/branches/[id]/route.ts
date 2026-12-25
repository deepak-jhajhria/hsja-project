
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const updateBranchSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    code: z.string().trim().min(2).max(30).optional(),
    type: z.enum(["HEAD_OFFICE", "TRAINING_CENTRE"]).optional(),
    address: z.string().trim().optional(),
    city: z.string().trim().optional(),
    district: z.string().trim().optional(),
    state: z.string().trim().optional(),
    postalCode: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
    email: z.union([
      z.string().trim().email(),
      z.literal(""),
    ]).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"ORGANISATION");

    if (!permission.authorized) {
      return NextResponse.json(
        { success: false, message: permission.message },
        { status: permission.status }
      );
    }

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "Invalid centre ID" },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();
    const validation = updateBranchSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid training centre information",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Only update a branch belonging to the admin's organization.
    const existingBranch = await prisma.branch.findFirst({
      where: {
        id,
        organizationId: permission.organizationId,
      },
      select: {
        id: true,
      },
    });

    if (!existingBranch) {
      return NextResponse.json(
        {
          success: false,
          message: "Training centre not found.",
        },
        { status: 404 }
      );
    }

    const branch = await prisma.branch.update({
      where: {
        id: existingBranch.id,
      },
      data: {
        ...data,
        code: data.code?.toUpperCase(),
        address: data.address === "" ? null : data.address,
        city: data.city === "" ? null : data.city,
        district: data.district === "" ? null : data.district,
        state: data.state === "" ? null : data.state,
        postalCode: data.postalCode === "" ? null : data.postalCode,
        phone: data.phone === "" ? null : data.phone,
        email: data.email === "" ? null : data.email,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Training centre updated successfully",
      branch,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "Centre code already exists" },
        { status: 409 }
      );
    }

    console.error("Training centre update error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update training centre" },
      { status: 500 }
    );
  }
}

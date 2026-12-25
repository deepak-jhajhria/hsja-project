
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const branchSchema = z.object({
  name: z.string().trim().min(2, "Centre name is required").max(150),
  code: z.string().trim().min(2, "Centre code is required").max(30),
  type: z.enum(["HEAD_OFFICE", "TRAINING_CENTRE"]),
  address: z.string().trim().optional(),
  city: z.string().trim().optional(),
  district: z.string().trim().optional(),
  state: z.string().trim().optional(),
  postalCode: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z.union([
    z.string().trim().email(),
    z.literal(""),
  ]).optional(),
});

export async function POST(request: NextRequest) {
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

    const body: unknown = await request.json();
    const validation = branchSchema.safeParse(body);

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

    const branch = await prisma.branch.create({
      data: {
        organizationId: permission.organizationId,
        name: data.name,
        code: data.code.toUpperCase(),
        type: data.type,
        address: data.address || null,
        city: data.city || null,
        district: data.district || null,
        state: data.state || null,
        postalCode: data.postalCode || null,
        phone: data.phone || null,
        email: data.email || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Training centre created successfully",
        branch,
      },
      { status: 201 }
    );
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

    console.error("Training centre creation error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create training centre" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";

const optionalText = (max: number) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().max(max).nullable().optional()
  );

const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),

    phone: z.preprocess(
      (value) =>
        typeof value === "string" && value.trim() === "" ? null : value,
      z
        .string()
        .trim()
        .max(20)
        .regex(
          /^(?:\+91[- ]?)?[6-9]\d{9}$/,
          "Please enter a valid Indian mobile number."
        )
        .nullable()
        .optional()
    ),

    dateOfBirth: z.preprocess(
      (value) =>
        typeof value === "string" && value.trim() === "" ? null : value,
      z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .nullable()
        .optional()
    ),

    gender: z.preprocess(
      (value) =>
        typeof value === "string" && value.trim() === "" ? null : value,
      z.enum(["Male", "Female", "Other"]).nullable().optional()
    ),

    fatherName: optionalText(150),
    motherName: optionalText(150),
    address: optionalText(500),
    city: optionalText(100),
    district: optionalText(100),
    state: optionalText(100),
    postalCode: optionalText(12),
    qualification: optionalText(200),
  })
  .strict();

export async function POST(request: Request) {
  try {
    const permission = await checkStudentPermission();

    if (!permission.authorized) {
      return NextResponse.json(
        { message: permission.message },
        { status: permission.status }
      );
    }

    const body: unknown = await request.json();
    const validation = profileUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message:
            validation.error.issues[0]?.message || "Invalid profile details.",
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: "No profile changes provided." },
        { status: 400 }
      );
    }

    let dateOfBirth: Date | null | undefined;

    if (data.dateOfBirth !== undefined) {
      if (data.dateOfBirth === null) {
        dateOfBirth = null;
      } else {
        const parsed = new Date(`${data.dateOfBirth}T00:00:00.000Z`);

        if (
          Number.isNaN(parsed.getTime()) ||
          parsed.toISOString().slice(0, 10) !== data.dateOfBirth ||
          parsed.getTime() > Date.now()
        ) {
          return NextResponse.json(
            { message: "Invalid date of birth." },
            { status: 400 }
          );
        }

        dateOfBirth = parsed;
      }
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const existingRequest = await tx.studentProfileUpdateRequest.findFirst({
          where: {
            studentId: permission.user.id,
            status: "PENDING",
          },
          select: { id: true },
        });

        if (existingRequest) {
          throw new Error("PENDING_REQUEST_EXISTS");
        }

        return tx.studentProfileUpdateRequest.create({
          data: {
            studentId: permission.user.id,

            ...(data.name !== undefined ? { name: data.name } : {}),
            ...(data.phone !== undefined ? { phone: data.phone } : {}),
            ...(dateOfBirth !== undefined ? { dateOfBirth } : {}),
            ...(data.gender !== undefined ? { gender: data.gender } : {}),
            ...(data.fatherName !== undefined
              ? { fatherName: data.fatherName }
              : {}),
            ...(data.motherName !== undefined
              ? { motherName: data.motherName }
              : {}),
            ...(data.address !== undefined ? { address: data.address } : {}),
            ...(data.city !== undefined ? { city: data.city } : {}),
            ...(data.district !== undefined ? { district: data.district } : {}),
            ...(data.state !== undefined ? { state: data.state } : {}),
            ...(data.postalCode !== undefined
              ? { postalCode: data.postalCode }
              : {}),
            ...(data.qualification !== undefined
              ? { qualification: data.qualification }
              : {}),
          },
        });
      },
      { isolationLevel: "Serializable" }
    );

    return NextResponse.json(
      {
        message: "Profile update request submitted successfully.",
        request: result,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "PENDING_REQUEST_EXISTS") {
      return NextResponse.json(
        { message: "You already have a pending profile update request." },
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
            "A profile request was submitted at the same time. Refresh and try again.",
        },
        { status: 409 }
      );
    }

    console.error("Student profile update error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

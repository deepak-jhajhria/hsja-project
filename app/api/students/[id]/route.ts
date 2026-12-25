import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const studentSchema = z.object({
    name: z.string().trim().min(2, "Student name is required.").max(150),

    email: z.string().trim().email("Invalid email address.").max(254).nullable(),

    phone: z.string().trim().max(20).nullable(),

    dateOfBirth: z.string().nullable(),
    gender: z.string().trim().max(30).nullable(),
    fatherName: z.string().trim().max(150).nullable(),
    motherName: z.string().trim().max(150).nullable(),
    address: z.string().trim().max(500).nullable(),
    city: z.string().trim().max(100).nullable(),
    district: z.string().trim().max(100).nullable(),
    state: z.string().trim().max(100).nullable(),
    postalCode: z.string().trim().max(12).nullable(),
    qualification: z.string().trim().max(150).nullable(),

    status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]),
});

function isValidDateString(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

function isValidPhone(value: string) {
    return /^(?:\+91[- ]?)?[6-9]\d{9}$/.test(value);
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const permission = await checkApiPermission([
            "SUPER_ADMIN",
            "CENTRAL_ADMIN",
        ],"STUDENTS");

        if (!permission.authorized) {
            return NextResponse.json(
                { error: permission.message },
                { status: permission.status }
            );
        }

        const { id } = await params;

        if (!z.string().uuid().safeParse(id).success) {
            return NextResponse.json(
                { error: "Invalid student ID." },
                { status: 400 }
            );
        }

        const body = await request.json();
        const validation = studentSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    error:
                        validation.error.issues[0]?.message ||
                        "Invalid student details.",
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        if (data.dateOfBirth) {
            if (!isValidDateString(data.dateOfBirth)) {
                return NextResponse.json(
                    { error: "Please enter a valid date of birth." },
                    { status: 400 }
                );
            }

            const today = new Date().toISOString().slice(0, 10);

            if (data.dateOfBirth > today) {
                return NextResponse.json(
                    { error: "Date of birth cannot be in the future." },
                    { status: 400 }
                );
            }
        }

        const email = data.email?.trim().toLowerCase() || null;
        const phone = data.phone?.trim() || null;

        if (phone && !isValidPhone(phone)) {
            return NextResponse.json(
                { error: "Please enter a valid Indian mobile number." },
                { status: 400 }
            );
        }

        const student = await prisma.studentProfile.findFirst({
            where: { id, organizationId: permission.organizationId },
            select: {
                id: true,
                userId: true,
            },
        });

        if (!student) {
            return NextResponse.json(
                { error: "Student not found." },
                { status: 404 }
            );
        }

        if (email || phone) {
            const duplicate = await prisma.user.findFirst({
                where: {
                    id: { not: student.userId },
                    OR: [
                        ...(email ? [{ email }] : []),
                        ...(phone ? [{ phone }] : []),
                    ],
                },
                select: {
                    email: true,
                    phone: true,
                },
            });

            if (duplicate) {
                if (duplicate.email === email && email) {
                    return NextResponse.json(
                        { error: "This email is already registered." },
                        { status: 409 }
                    );
                }

                return NextResponse.json(
                    { error: "This phone number is already registered." },
                    { status: 409 }
                );
            }
        }

        await prisma.$transaction([
            prisma.user.update({
                // Once linked, only the verified email-change flow may change this address.
                where: {
                    id: student.userId,
                    OR: [
                        { authUserId: null },
                        { email: email === null ? null : { equals: email, mode: "insensitive" } },
                    ],
                },
                data: {
                    name: data.name,
                    email,
                    phone,
                    status: data.status,
                },
            }),

            prisma.studentProfile.update({
                where: { id },
                data: {
                    dateOfBirth: data.dateOfBirth
                        ? new Date(`${data.dateOfBirth}T00:00:00.000Z`)
                        : null,
                    gender: data.gender || null,
                    fatherName: data.fatherName || null,
                    motherName: data.motherName || null,
                    address: data.address || null,
                    city: data.city || null,
                    district: data.district || null,
                    state: data.state || null,
                    postalCode: data.postalCode || null,
                    qualification: data.qualification || null,
                },
            }),
        ]);

        return NextResponse.json({
            message: "Student updated successfully!",
        });
    } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "P2025") {
            return NextResponse.json(
                { error: "Refresh the student record. For a linked account, request an email change from the student portal and verify the new address." },
                { status: 409 }
            );
        }

        console.error("Student update error:", error);

        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return NextResponse.json(
                { error: "Email or phone number is already registered." },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: "Something went wrong while updating student." },
            { status: 500 }
        );
    }
}

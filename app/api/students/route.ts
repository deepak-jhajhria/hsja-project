import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const optionalText = (max: number) =>
    z.string().trim().max(max).optional().or(z.literal(""));

const studentSchema = z.object({
    name: z.string().trim().min(2, "Student name is required").max(150),

    email: z.union([
        z.string().trim().email("Invalid email address").max(254),
        z.literal(""),
    ]).optional(),

    phone: optionalText(20),
    dateOfBirth: optionalText(10),
    gender: optionalText(30),
    fatherName: optionalText(150),
    motherName: optionalText(150),
    address: optionalText(500),
    city: optionalText(100),
    district: optionalText(100),
    state: optionalText(100),
    postalCode: optionalText(12),
    qualification: optionalText(150),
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

export async function POST(request: NextRequest) {
    try {
        const permission = await checkApiPermission([
            "SUPER_ADMIN",
            "CENTRAL_ADMIN",
        ],"STUDENTS");

        if (!permission.authorized) {
            return NextResponse.json(
                {
                    success: false,
                    message: permission.message,
                },
                { status: permission.status }
            );
        }

        const body = await request.json();
        const validation = studentSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        validation.error.issues[0]?.message ||
                        "Invalid student details.",
                },
                { status: 400 }
            );
        }

        const data = validation.data;

        let dateOfBirth: Date | null = null;

        if (data.dateOfBirth) {
            if (!isValidDateString(data.dateOfBirth)) {
                return NextResponse.json(
                    { success: false, message: "Invalid date of birth." },
                    { status: 400 }
                );
            }

            const today = new Date().toISOString().slice(0, 10);

            if (data.dateOfBirth > today) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Date of birth cannot be in the future.",
                    },
                    { status: 400 }
                );
            }

            dateOfBirth = new Date(
                `${data.dateOfBirth}T00:00:00.000Z`
            );
        }

        const email = data.email?.trim().toLowerCase() || null;
        const phone = data.phone?.trim() || null;

        if (phone && !isValidPhone(phone)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please enter a valid Indian mobile number.",
                },
                { status: 400 }
            );
        }

        if (email || phone) {
            const existingUser = await prisma.user.findFirst({
                where: {
                    OR: [
                        ...(email ? [{ email }] : []),
                        ...(phone ? [{ phone }] : []),
                    ],
                },
                select: {
                    id: true,
                },
            });

            if (existingUser) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Email or phone number is already registered.",
                    },
                    { status: 409 }
                );
            }
        }

        const admissionNo = `HSJA-STU-${new Date().getFullYear()}-${randomUUID()
            .replace(/-/g, "")
            .slice(0, 8)
            .toUpperCase()}`;

        const student = await prisma.user.create({
            data: {
                name: data.name,
                email,
                phone,
                studentProfile: {
                    create: {
                        organizationId: permission.organizationId,
                        admissionNo,
                        dateOfBirth,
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
                },
            },
            include: {
                studentProfile: true,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Student registered successfully.",
                student: {
                    id: student.id,
                    name: student.name,
                    email: student.email,
                    phone: student.phone,
                    admissionNo: student.studentProfile?.admissionNo,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Student registration error:", error);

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
                        "This email, phone or admission number is already registered.",
                },
                { status: 409 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Failed to register student.",
            },
            { status: 500 }
        );
    }
}
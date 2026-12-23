import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const verifySchema = z.object({
  email: z.string().trim().email().max(254),
  otp: z.string().regex(/^\d{6}$/, "OTP must be 6 digits."),
});

function hashOtp(studentId: string, email: string, otp: string) {
  const secret = process.env.EMAIL_OTP_SECRET;

  if (!secret) {
    throw new Error("EMAIL_OTP_SECRET is not configured.");
  }

  return createHmac("sha256", secret)
    .update(`${studentId}:${email}:${otp}`)
    .digest("hex");
}

function safeCompare(a: string, b: string) {
  const first = Buffer.from(a, "hex");
  const second = Buffer.from(b, "hex");

  return first.length === second.length && timingSafeEqual(first, second);
}

export async function POST(request: NextRequest) {
  try {
    const permission = await checkStudentPermission();

    if (!permission.authorized) {
      return NextResponse.json(
        { success: false, message: permission.message },
        { status: permission.status }
      );
    }

    const rate = await consumeRateLimit({ key: `email-change-verify:${permission.user.id}`, limit: 8, windowMs: 15 * 60 * 1000 });
    if (!rate.allowed) return NextResponse.json({ success: false, message: "Too many verification attempts. Please try again later." }, { status: 429 });

    const body = await request.json().catch(() => null);
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email and 6-digit OTP.",
        },
        { status: 400 }
      );
    }

    const studentId = permission.user.id;
    const email = parsed.data.email.toLowerCase();
    const otp = parsed.data.otp;

    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        email: true,
        status: true,
        authUserId: true,
      },
    });

    if (!student || student.status !== "ACTIVE" || !student.authUserId) {
      return NextResponse.json(
        { success: false, message: "Student account is not eligible." },
        { status: 403 }
      );
    }

    if (student.email?.toLowerCase() === email) {
      return NextResponse.json(
        { success: false, message: "This is already your current email." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        email: { equals: email, mode: "insensitive" },
        id: { not: studentId },
      },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "This email is already registered." },
        { status: 409 }
      );
    }

    const pendingRequest = await prisma.studentEmailChangeRequest.findFirst({
      where: {
        studentId,
        status: "PENDING",
      },
      select: { id: true },
    });

    if (pendingRequest) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have a pending email change request.",
        },
        { status: 409 }
      );
    }

    const otpRecord = await prisma.studentEmailChangeOtp.findFirst({
      where: {
        studentId,
        email,
        consumedAt: null,
        expiresAt: { gt: new Date() },
        attempts: { lt: 5 },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!otpRecord) {
      return NextResponse.json(
        {
          success: false,
          message:
            "OTP is invalid, expired or already used. Please request a new OTP.",
        },
        { status: 400 }
      );
    }

    const submittedHash = hashOtp(studentId, email, otp);

    if (!safeCompare(otpRecord.otpHash, submittedHash)) {
      const attemptUpdate = await prisma.studentEmailChangeOtp.updateMany({
        where: {
          id: otpRecord.id,
          consumedAt: null,
          attempts: otpRecord.attempts,
          expiresAt: { gt: new Date() },
        },
        data: { attempts: { increment: 1 } },
      });

      if (attemptUpdate.count === 0) {
        return NextResponse.json(
          {
            success: false,
            message: "OTP is no longer valid. Please request a new OTP.",
          },
          { status: 400 }
        );
      }

      const remainingAttempts = 4 - otpRecord.attempts;

      return NextResponse.json(
        {
          success: false,
          message:
            remainingAttempts > 0
              ? `Incorrect OTP. ${remainingAttempts} attempts remaining.`
              : "Maximum attempts reached. Please request a new OTP.",
        },
        { status: 400 }
      );
    }

    await prisma.$transaction(
      async (tx) => {
        const consumed = await tx.studentEmailChangeOtp.updateMany({
          where: {
            id: otpRecord.id,
            consumedAt: null,
            attempts: otpRecord.attempts,
            expiresAt: { gt: new Date() },
          },
          data: {
            consumedAt: new Date(),
            attempts: { increment: 1 },
          },
        });

        if (consumed.count !== 1) {
          throw new Error("OTP_ALREADY_USED");
        }

        const duplicateEmail = await tx.user.findFirst({
          where: {
            email: { equals: email, mode: "insensitive" },
            id: { not: studentId },
          },
          select: { id: true },
        });

        if (duplicateEmail) {
          throw new Error("EMAIL_ALREADY_REGISTERED");
        }

        const existingPending = await tx.studentEmailChangeRequest.findFirst({
          where: {
            studentId,
            status: "PENDING",
          },
          select: { id: true },
        });

        if (existingPending) {
          throw new Error("PENDING_REQUEST_EXISTS");
        }

        await tx.studentEmailChangeRequest.create({
          data: {
            studentId,
            newEmail: email,
            verifiedAt: new Date(),
            status: "PENDING",
          },
        });
      },
      {
        isolationLevel: "Serializable",
      }
    );

    return NextResponse.json({
      success: true,
      message:
        "Email verified successfully. Your email change request has been sent to the admin for approval.",
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "OTP_ALREADY_USED") {
        return NextResponse.json(
          {
            success: false,
            message: "OTP has already been used. Please request a new OTP.",
          },
          { status: 400 }
        );
      }

      if (error.message === "EMAIL_ALREADY_REGISTERED") {
        return NextResponse.json(
          { success: false, message: "This email is already registered." },
          { status: 409 }
        );
      }

      if (error.message === "PENDING_REQUEST_EXISTS") {
        return NextResponse.json(
          {
            success: false,
            message: "You already have a pending email change request.",
          },
          { status: 409 }
        );
      }
    }

    console.error("Verify email change OTP error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}

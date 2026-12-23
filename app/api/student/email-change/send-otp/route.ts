import { NextRequest, NextResponse } from "next/server";
import { randomInt, createHmac } from "crypto";
import { Resend } from "resend";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";

const emailSchema = z.object({ email: z.string().trim().email().max(254) });

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function hashOtp(studentId: string, email: string, otp: string) {
  const secret = process.env.EMAIL_OTP_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "EMAIL_OTP_SECRET must be configured with at least 32 characters."
    );
  }
  return createHmac("sha256", secret)
    .update(`${studentId}:${email}:${otp}`)
    .digest("hex");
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

    const body = await request.json().catch(() => null);
    const parsed = emailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const studentId = permission.user.id;
    const newEmail = parsed.data.email.toLowerCase();
    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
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
    if (student.email?.toLowerCase() === newEmail) {
      return NextResponse.json(
        { success: false, message: "This is already your current email." },
        { status: 400 }
      );
    }

    const [existingUser, pendingRequest] = await Promise.all([
      prisma.user.findFirst({
        where: {
          email: { equals: newEmail, mode: "insensitive" },
          id: { not: studentId },
        },
        select: { id: true },
      }),
      prisma.studentEmailChangeRequest.findFirst({
        where: { studentId, status: "PENDING" },
        select: { id: true },
      }),
    ]);
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "This email is already registered." },
        { status: 409 }
      );
    }
    if (pendingRequest) {
      return NextResponse.json(
        {
          success: false,
          message: "You already have a pending email change request.",
        },
        { status: 409 }
      );
    }

    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
      console.error("Email change OTP delivery is not configured.");
      return NextResponse.json(
        {
          success: false,
          message: "Email service is temporarily unavailable.",
        },
        { status: 503 }
      );
    }

    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const cooldownAgo = new Date(now.getTime() - 60 * 1000);
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = hashOtp(studentId, newEmail, otp);
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

    // A transaction-scoped PostgreSQL advisory lock serializes issuance across app instances.
    const reservation = await prisma.$transaction(async (tx) => {
      const lockKey = `hsja-email-change-otp:${studentId}`;
      await tx.$queryRaw`
  SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0)) IS NULL AS locked
`;

      const recentOtps = await tx.studentEmailChangeOtp.findMany({
        where: { studentId, email: newEmail, createdAt: { gte: oneHourAgo } },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
        take: 5,
      });
      if (recentOtps.length > 0 && recentOtps[0].createdAt > cooldownAgo)
        return "COOLDOWN" as const;
      if (recentOtps.length >= 5) return "LIMIT" as const;

      await tx.studentEmailChangeOtp.updateMany({
        where: { studentId, consumedAt: null },
        data: { consumedAt: now },
      });
      const record = await tx.studentEmailChangeOtp.create({
        data: {
          studentId,
          email: newEmail,
          otpHash,
          expiresAt,
          createdAt: now,
        },
        select: { id: true },
      });
      return { id: record.id } as const;
    });

    if (reservation === "COOLDOWN") {
      return NextResponse.json(
        {
          success: false,
          message: "Please wait 60 seconds before requesting another OTP.",
        },
        { status: 429 }
      );
    }
    if (reservation === "LIMIT") {
      return NextResponse.json(
        {
          success: false,
          message: "OTP limit reached. Please try again after one hour.",
        },
        { status: 429 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: newEmail,
      subject: "Verify your new HSJA email address",
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;">
        <h2>HSJA Email Verification</h2><p>Hello ${escapeHtml(student.name)},</p>
        <p>Use the following OTP to verify your new email address:</p>
        <div style="font-size:32px;font-weight:bold;letter-spacing:8px;padding:16px 0;">${otp}</div>
        <p>This OTP expires in 5 minutes.</p><p>If you did not request this change, you can ignore this email.</p><p>HSJA Team</p>
      </div>`,
    });

    if (error || !data) {
      await prisma.studentEmailChangeOtp.updateMany({
        where: { id: reservation.id, consumedAt: null },
        data: { consumedAt: new Date() },
      });
      console.error("Resend email error:", error);
      return NextResponse.json(
        {
          success: false,
          message: "Unable to send OTP. Please try again later.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully. Please check your email.",
    });
  } catch (error) {
    console.error("Send email change OTP error:", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 }
    );
  }
}

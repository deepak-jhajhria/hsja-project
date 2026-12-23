import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { checkApiPermission } from "@/lib/auth/api-permissions";
import {
  escapeAdminEmailHtml,
  hashAdminEmailOtp,
  isDevelopmentEmailChangeEnabled,
} from "@/lib/admin-email-change";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const requestSchema = z.object({ email: z.string().trim().email().max(254) });

type DiagnosticPhase =
  | "development_branch_verification"
  | "authorization"
  | "request_validation"
  | "admin_account_lookup"
  | "email_duplicate_checks"
  | "email_delivery_configuration"
  | "rate_limit_checks"
  | "otp_generation_and_hmac"
  | "database_transaction_and_insert"
  | "resend_request";

function safeDiagnosticError(error: unknown) {
  if (!error || typeof error !== "object") {
    return { errorName: "UnknownError", errorCode: undefined };
  }

  const diagnostic = error as { name?: unknown; code?: unknown };
  const errorName =
    typeof diagnostic.name === "string" &&
    /^[A-Za-z][A-Za-z0-9]{0,63}$/.test(diagnostic.name)
      ? diagnostic.name
      : "Error";
  const errorCode =
    typeof diagnostic.code === "string" &&
    /^[A-Za-z0-9_-]{1,64}$/.test(diagnostic.code)
      ? diagnostic.code
      : undefined;

  return { errorName, errorCode };
}

function logDiagnostic(
  phase: DiagnosticPhase,
  outcome: "started" | "completed" | "rejected",
) {
  console.info("Admin email OTP diagnostic", { phase, outcome });
}

export async function POST(request: NextRequest) {
  let phase: DiagnosticPhase = "development_branch_verification";
  let dbTransactionCompleted = false;

  try {
    logDiagnostic(phase, "started");
    if (!isDevelopmentEmailChangeEnabled()) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "Email changes are unavailable." },
        { status: 503 },
      );
    }
    logDiagnostic(phase, "completed");

    phase = "authorization";
    logDiagnostic(phase, "started");
    const permission = await checkApiPermission(["SUPER_ADMIN"]);
    if (!permission.authorized) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: permission.message },
        { status: permission.status },
      );
    }
    logDiagnostic(phase, "completed");

    phase = "request_validation";
    logDiagnostic(phase, "started");
    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    logDiagnostic(phase, "completed");

    const userId = permission.user.id;
    const email = parsed.data.email.toLowerCase();

    phase = "admin_account_lookup";
    logDiagnostic(phase, "started");
    const admin = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, authUserId: true, status: true },
    });
    if (!admin || admin.status !== "ACTIVE" || !admin.authUserId) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "Admin account is not eligible." },
        { status: 403 },
      );
    }
    logDiagnostic(phase, "completed");

    phase = "email_duplicate_checks";
    logDiagnostic(phase, "started");
    if (admin.email?.toLowerCase() === email) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "This is already your current email." },
        { status: 400 },
      );
    }
    const duplicate = await prisma.user.findFirst({
      where: { id: { not: userId }, email: { equals: email, mode: "insensitive" } },
      select: { id: true },
    });
    if (duplicate) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "This email is already registered." },
        { status: 409 },
      );
    }
    logDiagnostic(phase, "completed");

    phase = "email_delivery_configuration";
    logDiagnostic(phase, "started");
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "Email service is temporarily unavailable." },
        { status: 503 },
      );
    }
    logDiagnostic(phase, "completed");

    phase = "rate_limit_checks";
    logDiagnostic(phase, "started");
    const limit = await consumeRateLimit({
      key: `admin-email-change-send:${userId}`,
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!limit.allowed) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "OTP request limit reached. Please try again later." },
        { status: 429 },
      );
    }

    const now = new Date();
    const cooldown = new Date(now.getTime() - 60_000);
    const recent = await prisma.adminEmailChangeOtp.findFirst({
      where: { userId, createdAt: { gte: cooldown } },
      select: { id: true },
    });
    if (recent) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "Please wait 60 seconds before requesting another OTP." },
        { status: 429 },
      );
    }
    logDiagnostic(phase, "completed");

    phase = "otp_generation_and_hmac";
    logDiagnostic(phase, "started");
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = hashAdminEmailOtp(userId, email, otp);
    const expiresAt = new Date(now.getTime() + 5 * 60_000);
    logDiagnostic(phase, "completed");

    phase = "database_transaction_and_insert";
    logDiagnostic(phase, "started");
    const record = await prisma.$transaction(async (tx) => {
      const lockKey = `hsja-admin-email-change-otp:${userId}`;
      const lockResult = await tx.$queryRaw<Array<{ locked: boolean }>>`
        SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0)) IS NULL AS locked
      `;
      if (lockResult.length !== 1 || typeof lockResult[0]?.locked !== "boolean") {
        throw new Error("ADVISORY_LOCK_RESULT_INVALID");
      }
      const recentRecords = await tx.adminEmailChangeOtp.count({
        where: { userId, createdAt: { gte: new Date(now.getTime() - 60 * 60_000) } },
      });
      if (recentRecords >= 5) return null;
      await tx.adminEmailChangeOtp.updateMany({
        where: { userId, consumedAt: null },
        data: { consumedAt: now },
      });
      return tx.adminEmailChangeOtp.create({
        data: { userId, email, otpHash, expiresAt, createdAt: now },
        select: { id: true },
      });
    });
    dbTransactionCompleted = true;
    if (!record) {
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "OTP request limit reached. Please try again later." },
        { status: 429 },
      );
    }
    logDiagnostic(phase, "completed");

    phase = "resend_request";
    logDiagnostic(phase, "started");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Verify your new HSJA Admin email address",
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;"><h2>HSJA Admin Email Verification</h2><p>Hello ${escapeAdminEmailHtml(admin.name)},</p><p>Your verification code is:</p><div style="font-size:32px;font-weight:bold;letter-spacing:8px;padding:16px 0;">${otp}</div><p>This code expires in 5 minutes. If you did not request this change, ignore this email.</p><p>HSJA Team</p></div>`,
    });
    if (error || !data) {
      await prisma.adminEmailChangeOtp.updateMany({
        where: { id: record.id, consumedAt: null },
        data: { consumedAt: new Date() },
      });
      console.error("Admin email OTP delivery failed.", {
        phase,
        ...safeDiagnosticError(error),
        dbTransactionCompleted,
      });
      logDiagnostic(phase, "rejected");
      return NextResponse.json(
        { success: false, message: "Unable to send OTP. Please try again later." },
        { status: 502 },
      );
    }
    logDiagnostic(phase, "completed");

    return NextResponse.json({ success: true, message: "OTP sent successfully. Please check your new email address." });
  } catch (error) {
    console.error("Admin email OTP request failed.", {
      phase,
      ...safeDiagnosticError(error),
      dbTransactionCompleted,
    });
    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}

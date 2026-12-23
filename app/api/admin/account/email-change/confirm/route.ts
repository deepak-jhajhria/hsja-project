import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/server";
import { checkApiPermission } from "@/lib/auth/api-permissions";
import {
  hashAdminEmailOtp,
  isDevelopmentEmailChangeEnabled,
  matchesAdminEmailOtp,
} from "@/lib/admin-email-change";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const requestSchema = z.object({
  email: z.string().trim().email().max(254),
  otp: z.string().regex(/^\d{6}$/),
});

export async function POST(request: NextRequest) {
  if (!isDevelopmentEmailChangeEnabled()) {
    return NextResponse.json({ success: false, message: "Email changes are unavailable." }, { status: 503 });
  }

  const permission = await checkApiPermission(["SUPER_ADMIN"]);
  if (!permission.authorized) {
    return NextResponse.json({ success: false, message: permission.message }, { status: permission.status });
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, message: "Enter a valid email and six-digit OTP." }, { status: 400 });
    }

    const userId = permission.user.id;
    const email = parsed.data.email.toLowerCase();
    const attemptLimit = await consumeRateLimit({ key: `admin-email-change-confirm:${userId}`, limit: 8, windowMs: 15 * 60 * 1000 });
    if (!attemptLimit.allowed) {
      return NextResponse.json({ success: false, message: "Too many attempts. Please try again later." }, { status: 429 });
    }

    const admin = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, authUserId: true, status: true, organizationRoles: { where: { role: "SUPER_ADMIN" }, select: { id: true }, take: 1 } },
    });
    if (!admin || admin.status !== "ACTIVE" || !admin.authUserId || admin.organizationRoles.length === 0 || !admin.email) {
      return NextResponse.json({ success: false, message: "Admin account is not eligible." }, { status: 403 });
    }

    const sessionResult = await auth.getSession();
    const sessionUser = sessionResult.data?.user;
    if (!sessionUser || sessionUser.id !== admin.authUserId || sessionUser.email !== admin.email) {
      return NextResponse.json({ success: false, message: "Your session no longer matches the Admin account." }, { status: 403 });
    }

    const otpRecord = await prisma.adminEmailChangeOtp.findFirst({
      where: { userId, email, consumedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 } },
      orderBy: { createdAt: "desc" },
    });
    if (!otpRecord) {
      return NextResponse.json({ success: false, message: "OTP is invalid or expired. Request a new code." }, { status: 400 });
    }

    let suppliedHash: string;
    try {
      suppliedHash = hashAdminEmailOtp(userId, email, parsed.data.otp);
    } catch {
      return NextResponse.json({ success: false, message: "Email verification is temporarily unavailable." }, { status: 503 });
    }
    if (!matchesAdminEmailOtp(otpRecord.otpHash, suppliedHash)) {
      await prisma.adminEmailChangeOtp.updateMany({
        where: { id: otpRecord.id, consumedAt: null, attempts: { lt: 5 } },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ success: false, message: "OTP is incorrect." }, { status: 400 });
    }

    const duplicate = await prisma.user.findFirst({
      where: { id: { not: userId }, email: { equals: email, mode: "insensitive" } },
      select: { id: true },
    });
    if (duplicate) {
      return NextResponse.json({ success: false, message: "This email is already registered." }, { status: 409 });
    }

    let authWasUpdated = false;
    const oldEmail = admin.email;
    const originalEmailVerified = sessionUser.emailVerified === true;
    try {
      await prisma.$transaction(async (tx) => {
        const claimed = await tx.adminEmailChangeOtp.updateMany({
          where: { id: otpRecord.id, userId, email, consumedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 }, otpHash: otpRecord.otpHash },
          data: { consumedAt: new Date() },
        });
        if (claimed.count !== 1) throw new Error("OTP_CLAIM_FAILED");

        const current = await tx.user.findUnique({
          where: { id: userId },
          select: { email: true, authUserId: true, status: true, organizationRoles: { where: { role: "SUPER_ADMIN" }, select: { id: true }, take: 1 } },
        });
        if (!current || current.status !== "ACTIVE" || current.authUserId !== admin.authUserId || current.email !== oldEmail || current.organizationRoles.length === 0) {
          throw new Error("ADMIN_STATE_CHANGED");
        }
        const collision = await tx.user.findFirst({ where: { id: { not: userId }, email: { equals: email, mode: "insensitive" } }, select: { id: true } });
        if (collision) throw new Error("EMAIL_ALREADY_REGISTERED");

        const updated = await auth.admin.updateUser({
          userId: admin.authUserId,
          data: { email, emailVerified: true },
        });
        if (updated.error) throw new Error("NEON_AUTH_UPDATE_FAILED");
        authWasUpdated = true;

        const dbUpdate = await tx.user.updateMany({
          where: { id: userId, authUserId: admin.authUserId, email: oldEmail, status: "ACTIVE", organizationRoles: { some: { role: "SUPER_ADMIN" } } },
          data: { email },
        });
        if (dbUpdate.count !== 1) throw new Error("APPLICATION_USER_UPDATE_FAILED");
      }, { isolationLevel: "Serializable" });
    } catch (error) {
      if (authWasUpdated) {
        try {
          const compensation = await auth.admin.updateUser({
            userId: admin.authUserId,
            data: { email: oldEmail, emailVerified: originalEmailVerified },
          });
          if (compensation.error) throw new Error("AUTH_COMPENSATION_FAILED");
        } catch {
          const incidentId = crypto.randomUUID();
          console.error("Admin email reconciliation required", { incidentId, userId, authUpdateCompleted: true });
          return NextResponse.json({ success: false, code: "EMAIL_RECONCILIATION_REQUIRED", incidentId, message: "Email verification succeeded, but the account update could not be completed or restored. Contact support with the incident ID before signing in again." }, { status: 500 });
        }
      }
      if (error instanceof Error && error.message === "EMAIL_ALREADY_REGISTERED") {
        return NextResponse.json({ success: false, message: "This email is already registered." }, { status: 409 });
      }
      if (error instanceof Error && error.message === "OTP_CLAIM_FAILED") {
        return NextResponse.json({ success: false, message: "OTP is invalid, expired, or already used." }, { status: 400 });
      }
      if (error instanceof Error && error.message === "ADMIN_STATE_CHANGED") {
        return NextResponse.json({ success: false, message: "Admin account changed. Sign in again and retry." }, { status: 409 });
      }
      console.error("Admin email change failed", { userId, authUpdateCompleted: authWasUpdated });
      return NextResponse.json({ success: false, message: "Unable to update the email address. Please try again." }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Admin email updated successfully. Please sign in again with the new address." });
  } catch {
    console.error("Admin email confirmation failed.");
    return NextResponse.json({ success: false, message: "Something went wrong." }, { status: 500 });
  }
}

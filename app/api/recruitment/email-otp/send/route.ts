import { NextResponse } from "next/server";
import { createHmac, randomInt } from "node:crypto";
import { Resend } from "resend";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getPublicOrganizationId } from "@/lib/public-organization";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const schema = z.object({ email: z.string().trim().email().max(254) });
const hashOtp = (organizationId: string, email: string, otp: string) => {
  const secret = process.env.EMAIL_OTP_SECRET;
  if (!secret || secret.length < 32) throw new Error("EMAIL_OTP_SECRET is not configured.");
  return createHmac("sha256", secret).update(`${organizationId}:${email}:${otp}`).digest("hex");
};
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]!));

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
    const organizationId = await getPublicOrganizationId();
    if (!organizationId) return NextResponse.json({ message: "Recruitment is not configured." }, { status: 503 });
    const email = parsed.data.email.toLowerCase();
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const [ipLimit, emailLimit] = await Promise.all([
      consumeRateLimit({ key: `recruitment-otp-ip:${ip}`, limit: 10, windowMs: 60 * 60 * 1000 }),
      consumeRateLimit({ key: `recruitment-otp-email:${organizationId}:${email}`, limit: 5, windowMs: 60 * 60 * 1000 }),
    ]);
    if (!ipLimit.allowed || !emailLimit.allowed) return NextResponse.json({ message: "OTP request limit reached. Please try again later." }, { status: 429 });
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
    const now = new Date();
    const otp = randomInt(100000, 1000000).toString();
    const record = await prisma.$transaction(async tx => {
      const lockKey = `hsja-recruitment-otp:${organizationId}:${email}`;
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0)) IS NULL AS locked`;
      const recent = await tx.recruitmentEmailOtp.findMany({ where: { organizationId, email, createdAt: { gte: new Date(now.getTime() - 60 * 60 * 1000) } }, orderBy: { createdAt: "desc" }, take: 5 });
      if (recent[0] && recent[0].createdAt > new Date(now.getTime() - 60 * 1000)) throw new Error("COOLDOWN");
      if (recent.length >= 5) throw new Error("LIMIT");
      await tx.recruitmentEmailOtp.updateMany({ where: { organizationId, email, consumedAt: null }, data: { consumedAt: now } });
      return tx.recruitmentEmailOtp.create({ data: { organizationId, email, otpHash: hashOtp(organizationId, email, otp), expiresAt: new Date(now.getTime() + 5 * 60 * 1000) }, select: { id: true } });
    });
    const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM, to: email, subject: "Your HSJA recruitment verification code",
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px"><h2>HSJA Email Verification</h2><p>Use this one-time code to verify your email address for your recruitment application.</p><div style="font-size:32px;font-weight:bold;letter-spacing:8px;padding:16px 0">${otp}</div><p>This code expires in five minutes and can be used only once.</p><p>If you did not request this code, ignore this email.</p><p>HSJA Team</p></div>`,
    });
    if (error || !data) {
      await prisma.recruitmentEmailOtp.updateMany({ where: { id: record.id, consumedAt: null }, data: { consumedAt: new Date() } });
      return NextResponse.json({ message: "Unable to send verification code. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ success: true, otpId: record.id, expiresIn: 300, message: "Verification code sent. Check your inbox." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "COOLDOWN") return NextResponse.json({ message: "Wait 60 seconds before requesting another code." }, { status: 429 });
    if (message === "LIMIT") return NextResponse.json({ message: "You have reached the hourly OTP limit." }, { status: 429 });
    console.error("Recruitment OTP send failed:", error);
    return NextResponse.json({ message: "Email verification could not be started." }, { status: 500 });
  }
}

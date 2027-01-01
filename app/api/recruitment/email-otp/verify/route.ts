import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getPublicOrganizationId } from "@/lib/public-organization";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const schema = z.object({ otpId: z.string().uuid(), email: z.string().trim().email().max(254), otp: z.string().regex(/^\d{6}$/) });
const hashOtp = (organizationId: string, email: string, otp: string) => {
  const secret = process.env.EMAIL_OTP_SECRET;
  if (!secret || secret.length < 32) throw new Error("EMAIL_OTP_SECRET is not configured.");
  return createHmac("sha256", secret).update(`${organizationId}:${email}:${otp}`).digest("hex");
};
export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ message: "Enter the six-digit code sent to your email." }, { status: 400 });
    const organizationId = await getPublicOrganizationId();
    if (!organizationId) return NextResponse.json({ message: "Recruitment is not configured." }, { status: 503 });
    const email = parsed.data.email.toLowerCase();
    const rate = await consumeRateLimit({ key: `recruitment-otp-verify:${parsed.data.otpId}`, limit: 5, windowMs: 15 * 60 * 1000 });
    if (!rate.allowed) return NextResponse.json({ message: "Too many attempts. Request a new code." }, { status: 429 });
    const record = await prisma.recruitmentEmailOtp.findFirst({ where: { id: parsed.data.otpId, organizationId, email, consumedAt: null, verifiedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: 5 } } });
    if (!record) return NextResponse.json({ message: "Code expired or already used. Request a new one." }, { status: 400 });
    const expected = Buffer.from(record.otpHash, "hex"), actual = Buffer.from(hashOtp(organizationId, email, parsed.data.otp), "hex");
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
      await prisma.recruitmentEmailOtp.updateMany({ where: { id: record.id, attempts: record.attempts, consumedAt: null }, data: { attempts: { increment: 1 }, ...(record.attempts >= 4 ? { consumedAt: new Date() } : {}) } });
      return NextResponse.json({ message: record.attempts >= 4 ? "Maximum attempts reached. Request a new code." : `Incorrect code. ${4 - record.attempts} attempts remaining.` }, { status: 400 });
    }
    const updated = await prisma.recruitmentEmailOtp.updateMany({ where: { id: record.id, attempts: record.attempts, consumedAt: null, verifiedAt: null, expiresAt: { gt: new Date() } }, data: { verifiedAt: new Date() } });
    if (updated.count !== 1) return NextResponse.json({ message: "Code has expired or was already used." }, { status: 409 });
    return NextResponse.json({ success: true, otpId: record.id, email, message: "Email verified successfully." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Recruitment OTP verify failed:", error);
    return NextResponse.json({ message: "Unable to verify this email right now." }, { status: 500 });
  }
}

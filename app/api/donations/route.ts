import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getPublicOrganizationId } from "@/lib/public-organization";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const donationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/),
  amount: z.coerce.number().finite().min(1).max(1_000_000),
  purpose: z.enum(["GENERAL", "EDUCATION", "WOMEN_EMPOWERMENT", "COMMUNITY"]),
  anonymous: z.boolean().default(false),
  utr: z.string().trim().min(8).max(40).regex(/^[A-Za-z0-9-]+$/),
  pan: z.string().trim().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/).optional().or(z.literal("")),
  address: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateLimit = await consumeRateLimit({
      key: "donation:" + ip,
      limit: 8,
      windowMs: 60 * 60 * 1000,
    });
    if (!rateLimit.allowed) {
      return NextResponse.json({ message: "Too many submissions. Try again later." }, { status: 429 });
    }

    const parsed = donationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Please correct the highlighted fields.", errors: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const organizationId = await getPublicOrganizationId();
    if (!organizationId) {
      return NextResponse.json(
        { message: "HSJA organisation is not configured for public donations. Set HSJA_PUBLIC_ORGANIZATION_ID to the HSJA organisation ID." },
        { status: 503 },
      );
    }

    const donor = parsed.data;
    const duplicate = await prisma.donation.findFirst({
      where: {
        organizationId,
        utr: { equals: donor.utr, mode: "insensitive" },
        status: { in: ["PENDING", "VERIFIED"] },
      },
      select: { id: true },
    });
    if (duplicate) {
      return NextResponse.json({ message: "This UPI reference was already submitted." }, { status: 409 });
    }

    const reference = "HSJA-DON-" + new Date().getFullYear() + "-" + randomUUID().slice(0, 8).toUpperCase();
    const donation = await prisma.donation.create({
      data: {
        organizationId,
        reference,
        name: donor.anonymous ? "Anonymous donor" : donor.name,
        email: donor.email,
        phone: donor.phone,
        amount: donor.amount,
        purpose: donor.purpose,
        anonymous: donor.anonymous,
        utr: donor.utr,
        pan: donor.pan || null,
        address: donor.address || null,
        status: "PENDING",
      },
      select: { id: true, reference: true, status: true },
    });

    return NextResponse.json(
      { success: true, id: donation.id, reference: donation.reference, status: donation.status },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Donation submission failed:", error);
    return NextResponse.json(
      { message: "Unable to submit donation right now. Please try again shortly." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

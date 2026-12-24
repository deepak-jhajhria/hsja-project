import { NextRequest, NextResponse } from "next/server";
import { getPublicOrganizationId } from "@/lib/public-organization";
import { randomUUID } from "node:crypto";
import { enquiryCategories } from "@/lib/enquiry-categories";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()).or(z.literal("" )).optional(),
  phone: z.string().trim().regex(/^(?:\+91[- ]?)?[6-9]\d{9}$/, "Enter a valid Indian mobile number."),
  category: z.enum(enquiryCategories),
  qualification: z.string().trim().max(150).optional(),
  sourcePage: z.string().max(250).regex(/^\/(?!\/)/).optional(),
  consent: z.literal(true),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(200).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
    const limit = await consumeRateLimit({ key: `public-contact:${ip}`, limit: 5, windowMs: 60 * 60 * 1000 });
    if (!limit.allowed) return NextResponse.json({ success: false, message: "Too many messages. Please try again later." }, { status: 429 });

    const body: unknown = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message || "Please check the form." }, { status: 400 });
    if (parsed.data.website) return NextResponse.json({ success: true, message: "Message received." });

    const organizationId=await getPublicOrganizationId();
    if(!organizationId)return NextResponse.json({success:false,message:"Enquiries are not configured yet."},{status:503});
    const reference = `HSJA-ENQ-${randomUUID().toUpperCase()}`;
    await prisma.contactMessage.create({ data: {
      name: parsed.data.name,
      email: parsed.data.email || null,
      organizationId, reference, category: parsed.data.category, qualification: parsed.data.qualification || null, sourcePage: parsed.data.sourcePage || null, consentAt: new Date(),
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    } });
    return NextResponse.json({ success: true, message: "Message submitted successfully.", reference }, { status: 201 });
  } catch (error) {
    console.error("Public contact submission failed:", error);
    return NextResponse.json({ success: false, message: "Unable to submit your message right now. Please try again later." }, { status: 500 });
  }
}

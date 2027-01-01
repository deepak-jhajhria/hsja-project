import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

export async function GET() {
  try {
    const permission = await checkApiPermission(["SUPER_ADMIN", "CENTRAL_ADMIN"], "NGO");
    if (!permission.authorized) {
      return NextResponse.json({ message: permission.message }, { status: permission.status });
    }

    const rows = await prisma.donation.findMany({
      where: { organizationId: permission.organizationId },
      orderBy: { createdAt: "desc" },
      take: 300,
      select: {
        id: true,
        reference: true,
        receiptNumber: true,
        name: true,
        email: true,
        phone: true,
        amount: true,
        purpose: true,
        utr: true,
        status: true,
        reviewNote: true,
        reviewedAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      { rows },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Admin donation list failed:", error);
    return NextResponse.json(
      { message: "Unable to load donations. Check the database migration and server logs." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const permission = await checkApiPermission(["SUPER_ADMIN", "CENTRAL_ADMIN"], "NGO");
    if (!permission.authorized) {
      return NextResponse.json({ message: permission.message }, { status: permission.status });
    }

    const parsed = z.object({
      id: z.string().uuid(),
      status: z.enum(["VERIFIED", "REJECTED"]),
      note: z.string().trim().min(3).max(500),
    }).safeParse(await request.json().catch(() => null));

    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid review details." }, { status: 400 });
    }

    const donation = await prisma.$transaction(async (tx) => {
      const row = await tx.donation.findFirst({
        where: {
          id: parsed.data.id,
          organizationId: permission.organizationId,
          status: "PENDING",
        },
      });
      if (!row) throw new Error("Donation is no longer pending.");

      const updated = await tx.donation.update({
        where: { id: row.id },
        data: {
          status: parsed.data.status,
          reviewNote: parsed.data.note,
          reviewedById: permission.user.id,
          reviewedAt: new Date(),
          ...(parsed.data.status === "VERIFIED"
            ? { receiptNumber: "HSJA-R-" + new Date().getFullYear() + "-" + row.id.slice(0, 8).toUpperCase() }
            : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          organizationId: permission.organizationId,
          actorId: permission.user.id,
          action: "DONATION_" + parsed.data.status,
          entity: "Donation",
          entityId: row.id,
        },
      });
      return updated;
    });

    return NextResponse.json({ success: true, donation });
  } catch (error) {
    console.error("Admin donation review failed:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unable to review donation." },
      { status: 409, headers: { "Cache-Control": "no-store" } },
    );
  }
}

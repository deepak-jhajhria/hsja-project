import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const schema = z.object({ status: z.enum(["NEW", "READ", "RESOLVED"]) });
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const permission = await checkApiPermission(["SUPER_ADMIN", "CENTRAL_ADMIN"]);
    if (!permission.authorized) return NextResponse.json({ success: false, message: permission.message }, { status: permission.status });
    const { id } = await params;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ success: false, message: "Invalid message ID." }, { status: 400 });
    const body: unknown = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ success: false, message: "Invalid message status." }, { status: 400 });
    const result = await prisma.contactMessage.updateMany({ where: { id }, data: { status: parsed.data.status } });
    if (!result.count) return NextResponse.json({ success: false, message: "Message not found." }, { status: 404 });
    return NextResponse.json({ success: true, message: "Message status updated." });
  } catch (error) {
    console.error("Contact message status update failed:", error);
    return NextResponse.json({ success: false, message: "Unable to update message." }, { status: 500 });
  }
}

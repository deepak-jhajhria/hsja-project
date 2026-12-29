import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const idSchema = z.string().uuid();

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const permission = await checkStudentPermission();
  if (!permission.authorized) return NextResponse.json({ success: false, message: permission.message }, { status: permission.status });
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ success: false, message: "Document not found." }, { status: 404 });
  const rate = await consumeRateLimit({ key: `student-document-download:${permission.user.id}`, limit: 60, windowMs: 60 * 60 * 1000 });
  if (!rate.allowed) return NextResponse.json({ success: false, message: "Download limit reached." }, { status: 429 });
  const document = await prisma.studentDocument.findFirst({ where: { id, studentId: permission.user.studentProfile.id, scanStatus: "CLEAN" }, select: { fileData: true, fileName: true, mimeType: true } });
  if (!document?.fileData) return NextResponse.json({ success: false, message: "Document not found." }, { status: 404 });
  const safeName = document.fileName.replace(/["\\\r\n]/g, "_");
  return new NextResponse(Buffer.from(document.fileData), { headers: {
    "Content-Type": document.mimeType, "Content-Length": String(document.fileData.byteLength),
    "Content-Disposition": `attachment; filename="${safeName}"`, "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store, max-age=0", "Content-Security-Policy": "default-src 'none'; sandbox",
  } });
}

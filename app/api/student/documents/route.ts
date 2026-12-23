import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
const documentTypeSchema = z.string().trim().min(2).max(60);

function detectMime(b: Uint8Array): string | null {
  if (b.length >= 5 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 && b[4] === 0x2d) return "application/pdf";
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "image/png";
  return null;
}

export async function GET() {
  const permission = await checkStudentPermission();
  if (!permission.authorized) return NextResponse.json({ success: false, message: permission.message }, { status: permission.status });
  const documents = await prisma.studentDocument.findMany({
    where: { studentId: permission.user.studentProfile.id },
    select: { id: true, documentType: true, fileName: true, mimeType: true, sizeBytes: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ success: true, documents }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: NextRequest) {
  try {
    const permission = await checkStudentPermission();
    if (!permission.authorized) return NextResponse.json({ success: false, message: permission.message }, { status: permission.status });
    const rate = await consumeRateLimit({ key: `student-document-upload:${permission.user.id}`, limit: 10, windowMs: 60 * 60 * 1000 });
    if (!rate.allowed) return NextResponse.json({ success: false, message: "Upload limit reached. Please try again later." }, { status: 429, headers: { "Retry-After": String(Math.max(1, Math.ceil((rate.resetAt.getTime() - Date.now()) / 1000))) } });

    const form = await request.formData();
    const file = form.get("file");
    const parsedType = documentTypeSchema.safeParse(form.get("documentType"));
    if (!(file instanceof File) || !parsedType.success) return NextResponse.json({ success: false, message: "Select a valid document and document type." }, { status: 400 });
    if (file.size < 1 || file.size > MAX_FILE_SIZE) return NextResponse.json({ success: false, message: "File size must be between 1 byte and 5 MB." }, { status: 413 });
    if (!allowedTypes.has(file.type)) return NextResponse.json({ success: false, message: "Only PDF, JPG and PNG files are allowed." }, { status: 415 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectMime(bytes);
    if (!detected || detected !== file.type) return NextResponse.json({ success: false, message: "File content does not match its declared type." }, { status: 415 });

    const safeName = file.name.replace(/[\\/\x00-\x1f\x7f]/g, "_").trim().slice(0, 160) || "document";
    const id = randomUUID();
    await prisma.studentDocument.create({ data: {
      id, studentId: permission.user.studentProfile.id, documentType: parsedType.data,
      fileName: safeName, fileUrl: `/api/student/documents/${id}/download`,
      mimeType: detected, sizeBytes: bytes.byteLength, fileData: bytes,
    } });
    return NextResponse.json({ success: true, message: "Document uploaded successfully.", document: { id, documentType: parsedType.data, fileName: safeName, mimeType: detected, sizeBytes: bytes.byteLength } }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Student document upload failed:", error);
    return NextResponse.json({ success: false, message: "Unable to upload document." }, { status: 500 });
  }
}

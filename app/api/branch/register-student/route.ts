import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { checkBranchAccess } from "@/lib/auth/branch-access";
import { uuid, text } from "@/lib/operations-validation";
const input = z.object({
  requestId: uuid,
  batchId: uuid,
  name: text(150).min(2),
  email: z.union([z.literal(""), z.string().trim().email().max(254)]),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/),
  qualification: text(150),
  remarks: text(1000),
  consent: z.literal("yes"),
});
export async function POST(req: Request) {
  const p = await checkBranchAccess("BRANCH_ADMIN");
  if (!p)
    return NextResponse.json({ message: "Access denied." }, { status: 403 });
  const parsed = input.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      {
        message:
          "Enter a name, valid mobile, optional email, batch and recorded consent.",
      },
      { status: 400 }
    );
  const d = parsed.data;
  try {
    await prisma.$transaction(
      async (tx) => {
        const b = await tx.batch.findFirst({
          where: {
            id: d.batchId,
            status: { in: ["UPCOMING", "RUNNING"] },
            course: { status: "ACTIVE" },
            branch: {
              id: { in: p.branchIds },
              organizationId: p.organizationId,
              status: "ACTIVE",
              allowStudentRegistration: true,
              memberships: {
                some: {
                  userId: p.user.id,
                  role: "BRANCH_ADMIN",
                  status: "ACTIVE",
                  user: { status: "ACTIVE" },
                },
              },
            },
          },
          include: { course: { select: { fees: true } } },
        });
        if (!b) throw new Error("DENIED");
        const prior = await tx.admission.findUnique({
          where: { id: d.requestId },
          select: { id: true, batchId: true },
        });
        if (prior) {
          if (
            prior.batchId !== b.id ||
            !(await tx.auditLog.findFirst({
              where: {
                organizationId: p.organizationId,
                actorId: p.user.id,
                entity: "Admission",
                entityId: prior.id,
                action: "BRANCH_REGISTER_STUDENT",
              },
            }))
          )
            throw new Error("DENIED");
          return;
        }
        const count = await tx.admission.count({
          where: { batchId: b.id, status: { in: ["PENDING", "CONFIRMED"] } },
        });
        if (b.capacity !== null && count >= b.capacity) throw new Error("FULL");
        const email = d.email.toLowerCase() || null;
        if (
          await tx.user.findFirst({
            where: {
              OR: [
                {
                  phone: {
                    in: [
                      d.phone,
                      `+91${d.phone}`,
                      `+91 ${d.phone}`,
                      `+91-${d.phone}`,
                    ],
                  },
                },
                ...(email
                  ? [{ email: { equals: email, mode: "insensitive" as const } }]
                  : []),
              ],
            },
            select: { id: true },
          })
        )
          throw new Error("DUPLICATE");
        const user = await tx.user.create({
          data: {
            name: d.name,
            email,
            phone: d.phone,
          },
          select: {
            id: true,
          },
        });

        const student = await tx.studentProfile.create({
          data: {
            userId: user.id,
            organizationId: p.organizationId,
            admissionNo: `HSJA-STU-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
            qualification: d.qualification || null,
          },
        });
        await tx.admission.create({
          data: {
            id: d.requestId,
            studentId: student.id,
            batchId: b.id,
            branchId: b.branchId,
            admissionNumber: `HSJA-ADM-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
            courseFee: b.course.fees,
            status: "PENDING",
            remarks: d.remarks || null,
          },
        });
        await tx.auditLog.createMany({
          data: [
            {
              organizationId: p.organizationId,
              actorId: p.user.id,
              entity: "StudentProfile",
              entityId: student.id,
              action: "BRANCH_REGISTER_WITH_CONSENT",
            },
            {
              organizationId: p.organizationId,
              actorId: p.user.id,
              entity: "Admission",
              entityId: d.requestId,
              action: "BRANCH_REGISTER_STUDENT",
            },
          ],
        });
      },
      { isolationLevel: "Serializable" }
    );
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json(
      {
        message:
          e instanceof Error && e.message === "FULL"
            ? "Batch is full."
            : "Registration not completed. Check delegation, existing student details and batch capacity; existing accounts must be handled by central admin.",
      },
      { status: 409 }
    );
  }
}

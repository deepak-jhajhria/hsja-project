import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const schema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  adminRemarks: z.string().trim().max(500).optional(),
});

type ActionError =
  | "EMAIL_REQUEST_NOT_FOUND"
  | "EMAIL_REQUEST_ALREADY_PROCESSED"
  | "STUDENT_NOT_ELIGIBLE"
  | "CURRENT_EMAIL_UNCHANGED"
  | "EMAIL_ALREADY_REGISTERED"
  | "NEON_AUTH_UPDATE_FAILED";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let authEmailChanged = false;
  let oldEmail = "";
  let authUserId = "";

  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"STUDENTS");

    if (!permission.authorized) {
      return NextResponse.json(
        { success: false, message: permission.message },
        { status: permission.status }
      );
    }

    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { success: false, message: "Invalid request ID." },
        { status: 400 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid action or remarks." },
        { status: 400 }
      );
    }

    const { action, adminRemarks } = parsed.data;

    if (action === "REJECT" && !adminRemarks) {
      return NextResponse.json(
        { success: false, message: "Rejection reason is required." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(
      async (tx) => {
        // Serialize all email-change decisions for this student. The lock is
        // held until the transaction commits or rolls back.
        const initialRequest = await tx.studentEmailChangeRequest.findFirst({
          where: {
            id,
            student: {
              studentProfile: {
                organizationId: permission.organizationId,
              },
            },
          },
          select: { studentId: true },
        });

        if (!initialRequest) {
          throw new Error("EMAIL_REQUEST_NOT_FOUND" satisfies ActionError);
        }

        const lockKey = `hsja-email-change-approval:${initialRequest.studentId}`;
        await tx.$queryRaw`
          SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0)) IS NULL AS locked
        `;

        // Re-read after acquiring the lock. A second admin request must see
        // the first request's committed status before it can touch Neon Auth.
        const emailRequest = await tx.studentEmailChangeRequest.findFirst({
          where: {
            id,
            student: {
              studentProfile: {
                organizationId: permission.organizationId,
              },
            },
          },
          include: {
            student: {
              select: {
                id: true,
                email: true,
                authUserId: true,
                status: true,
              },
            },
          },
        });

        if (!emailRequest) {
          throw new Error("EMAIL_REQUEST_NOT_FOUND" satisfies ActionError);
        }

        if (emailRequest.status !== "PENDING") {
          throw new Error(
            "EMAIL_REQUEST_ALREADY_PROCESSED" satisfies ActionError
          );
        }

        if (action === "REJECT") {
          const claimed = await tx.studentEmailChangeRequest.updateMany({
            where: { id, status: "PENDING" },
            data: {
              status: "REJECTED",
              reviewedById: permission.user.id,
              reviewedAt: new Date(),
              adminRemarks,
            },
          });

          if (claimed.count !== 1) {
            throw new Error(
              "EMAIL_REQUEST_ALREADY_PROCESSED" satisfies ActionError
            );
          }

          return { action: "REJECTED" as const };
        }

        if (
          emailRequest.student.status !== "ACTIVE" ||
          !emailRequest.student.authUserId ||
          !emailRequest.student.email
        ) {
          throw new Error("STUDENT_NOT_ELIGIBLE" satisfies ActionError);
        }

        const previousEmail = emailRequest.student.email;
        const nextEmail = emailRequest.newEmail.trim().toLowerCase();

        if (previousEmail.toLowerCase() === nextEmail) {
          throw new Error("CURRENT_EMAIL_UNCHANGED" satisfies ActionError);
        }

        const duplicate = await tx.user.findFirst({
          where: {
            email: { equals: nextEmail, mode: "insensitive" },
            id: { not: emailRequest.student.id },
          },
          select: { id: true },
        });

        if (duplicate) {
          throw new Error("EMAIL_ALREADY_REGISTERED" satisfies ActionError);
        }

        oldEmail = previousEmail;
        authUserId = emailRequest.student.authUserId;

        // Keep the per-student database lock while updating Neon Auth. This
        // prevents two admins from racing and one request rolling back the
        // other admin's successful Auth update.
        const authUpdate = await auth.admin.updateUser({
          userId: authUserId,
          data: {
            email: nextEmail,
            emailVerified: true,
          },
        });

        if (authUpdate.error) {
          console.error("NEON_AUTH_EMAIL_UPDATE_ERROR:", authUpdate.error);
          throw new Error("NEON_AUTH_UPDATE_FAILED" satisfies ActionError);
        }

        authEmailChanged = true;

        const claimed = await tx.studentEmailChangeRequest.updateMany({
          where: { id, status: "PENDING" },
          data: {
            status: "APPROVED",
            reviewedById: permission.user.id,
            reviewedAt: new Date(),
            adminRemarks: adminRemarks || null,
          },
        });

        if (claimed.count !== 1) {
          throw new Error(
            "EMAIL_REQUEST_ALREADY_PROCESSED" satisfies ActionError
          );
        }

        await tx.user.update({
          where: { id: emailRequest.student.id },
          data: { email: nextEmail },
        });

        return { action: "APPROVED" as const };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        maxWait: 10_000,
        timeout: 60_000,
      }
    );

    if (result.action === "REJECTED") {
      return NextResponse.json({
        success: true,
        message: "Email change request rejected.",
      });
    }

    return NextResponse.json({
      success: true,
      message:
        "Email change request approved. Student email updated successfully.",
    });
  } catch (error) {
    console.error("UPDATE_EMAIL_CHANGE_REQUEST_ERROR:", error);

    // If Neon Auth was changed but the database transaction failed, attempt
    // to restore the previous Auth email. A failure requires manual review.
    if (authEmailChanged && oldEmail && authUserId) {
      try {
        const rollback = await auth.admin.updateUser({
          userId: authUserId,
          data: {
            email: oldEmail,
            emailVerified: true,
          },
        });

        if (rollback.error) {
          console.error(
            "CRITICAL_EMAIL_CHANGE_ROLLBACK_ERROR:",
            rollback.error
          );
          return NextResponse.json(
            {
              success: false,
              message:
                "Neon Auth email update succeeded but the database update failed. Automatic rollback failed; manual reconciliation is required.",
            },
            { status: 500 }
          );
        }
      } catch (rollbackError) {
        console.error("CRITICAL_EMAIL_CHANGE_ROLLBACK_ERROR:", rollbackError);
        return NextResponse.json(
          {
            success: false,
            message:
              "Neon Auth email update succeeded but the database update failed. Automatic rollback failed; manual reconciliation is required.",
          },
          { status: 500 }
        );
      }
    }

    if (error instanceof Error) {
      switch (error.message) {
        case "EMAIL_REQUEST_NOT_FOUND":
          return NextResponse.json(
            { success: false, message: "Email change request not found." },
            { status: 404 }
          );
        case "EMAIL_REQUEST_ALREADY_PROCESSED":
          return NextResponse.json(
            { success: false, message: "Request was already processed." },
            { status: 409 }
          );
        case "STUDENT_NOT_ELIGIBLE":
          return NextResponse.json(
            {
              success: false,
              message:
                "Student account is inactive or not linked with Neon Auth.",
            },
            { status: 400 }
          );
        case "CURRENT_EMAIL_UNCHANGED":
          return NextResponse.json(
            {
              success: false,
              message: "Requested email is already the current email.",
            },
            { status: 400 }
          );
        case "EMAIL_ALREADY_REGISTERED":
          return NextResponse.json(
            {
              success: false,
              message:
                "This email is already registered to another HSJA account.",
            },
            { status: 409 }
          );
        case "NEON_AUTH_UPDATE_FAILED":
          return NextResponse.json(
            {
              success: false,
              message: "Unable to update student email in Neon Auth.",
            },
            { status: 400 }
          );
      }
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "This email is already registered." },
        { status: 409 }
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A database conflict occurred. Please try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process email change request.",
      },
      { status: 500 }
    );
  }
}

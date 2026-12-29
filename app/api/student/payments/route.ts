import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";

export async function GET() {
  await connection();

  try {
    const permission = await checkStudentPermission();

    if (!permission.authorized) {
      return NextResponse.json(
        { success: false, message: permission.message },
        { status: permission.status }
      );
    }

    const payments = await prisma.payment.findMany({
      where: {
        admission: {
          studentId: permission.user.studentProfile.id,
          // Never return payment records from another or unassigned centre.
          branchId: { in: permission.user.branchIds },
          branch: { status: "ACTIVE" },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        amount: true,
        method: true,
        status: true,
        receiptNumber: true,
        transactionReference: true,
        paidAt: true,
        createdAt: true,
        admission: {
          select: {
            admissionNumber: true,
            batch: {
              select: {
                name: true,
                course: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const formattedPayments = payments.map((payment) => ({
      id: payment.id,
      amount: Number(payment.amount),
      method: payment.method,
      status: payment.status,
      receiptNumber: payment.receiptNumber,
      transactionReference: payment.transactionReference,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
      admissionNumber: payment.admission.admissionNumber,
      batchName: payment.admission.batch.name,
      courseName: payment.admission.batch.course.name,
    }));

    return NextResponse.json({
      success: true,
      payments: formattedPayments,
    });
  } catch (error) {
    console.error("Student payment history API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load payment history" },
      { status: 500 }
    );
  }
}

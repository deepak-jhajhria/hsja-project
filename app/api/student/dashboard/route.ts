import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";

export async function GET() {
    await connection();

    try {
        const permission = await checkStudentPermission();

        if (!permission.authorized) {
            return NextResponse.json(
                {
                    success: false,
                    message: permission.message,
                },
                { status: permission.status }
            );
        }

        const student = await prisma.studentProfile.findUnique({
            where: {
                id: permission.user.studentProfile.id,
            },
            select: {
                admissionNo: true,
                dateOfBirth: true,
                gender: true,
                fatherName: true,
                motherName: true,
                address: true,
                city: true,
                district: true,
                state: true,
                postalCode: true,
                qualification: true,

                user: {
                    select: {
                        phone: true,
                    },
                },

                admissions: {
                    // A student may only see admissions at currently assigned,
                    // active centres within the organisation verified by the
                    // student permission boundary.
                    where: {
                        branchId: { in: permission.user.branchIds },
                        branch: { status: "ACTIVE" },
                    },
                    orderBy: {
                        admissionDate: "desc",
                    },
                    select: {
                        id: true,
                        admissionNumber: true,
                        admissionDate: true,
                        status: true,
                        courseFee: true,

                        batch: {
                            select: {
                                name: true,
                                startDate: true,
                                endDate: true,
                                course: {
                                    select: {
                                        name: true,
                                        code: true,
                                        durationMonths: true,
                                    },
                                },
                            },
                        },

                        branch: {
                            select: {
                                name: true,
                                city: true,
                                district: true,
                            },
                        },

                        payments: {
                            where: {
                                status: "COMPLETED",
                            },
                            select: {
                                amount: true,
                                refunds: {
                                    where: {
                                        status: "COMPLETED",
                                    },
                                    select: {
                                        amount: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!student) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Student profile not found",
                },
                { status: 404 }
            );
        }

        const admissions = student.admissions.map((admission) => {
            const totalPaid = admission.payments.reduce(
                (total, payment) => {
                    const paymentAmount = Number(payment.amount);

                    const refundedAmount = payment.refunds.reduce(
                        (refundTotal, refund) =>
                            refundTotal + Number(refund.amount),
                        0
                    );

                    const netPayment = Math.max(
                        0,
                        paymentAmount - refundedAmount
                    );

                    return total + netPayment;
                },
                0
            );

            const courseFee = Number(admission.courseFee);

            return {
                id: admission.id,
                admissionNumber: admission.admissionNumber,
                admissionDate: admission.admissionDate,
                status: admission.status,
                courseFee,
                totalPaid,
                pendingFee: Math.max(0, courseFee - totalPaid),

                course: admission.batch.course,

                batch: {
                    name: admission.batch.name,
                    startDate: admission.batch.startDate,
                    endDate: admission.batch.endDate,
                },

                branch: admission.branch,
            };
        });

        return NextResponse.json({
            success: true,

            student: {
                name: permission.user.name,
                email: permission.user.email,
                phone: student.user.phone,
                status: permission.user.status,
                admissionNo: student.admissionNo,

                dateOfBirth: student.dateOfBirth,
                gender: student.gender,
                fatherName: student.fatherName,
                motherName: student.motherName,
                address: student.address,
                city: student.city,
                district: student.district,
                state: student.state,
                postalCode: student.postalCode,
                qualification: student.qualification,
            },

            summary: {
                totalCourses: admissions.length,

                activeCourses: admissions.filter(
                    (item) =>
                        item.status === "CONFIRMED" ||
                        item.status === "PENDING"
                ).length,

                totalFees: admissions.reduce(
                    (total, item) => total + item.courseFee,
                    0
                ),

                totalPaid: admissions.reduce(
                    (total, item) => total + item.totalPaid,
                    0
                ),

                pendingFees: admissions.reduce(
                    (total, item) => total + item.pendingFee,
                    0
                ),
            },

            admissions,
        });
    } catch (error) {
        console.error("Student dashboard API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load student dashboard",
            },
            { status: 500 }
        );
    }
}
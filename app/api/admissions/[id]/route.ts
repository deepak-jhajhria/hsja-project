import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkBranchAccess } from "@/lib/auth/branch-access";
import { checkApiPermission } from "@/lib/auth/api-permissions";

const admissionSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "DROPPED"]),
  remarks: z.string().trim().max(1000).optional().nullable(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const permission = await checkApiPermission([
      "SUPER_ADMIN",
      "CENTRAL_ADMIN",
    ],"EDUCATION");

    const branchAccess = permission.authorized ? null : await checkBranchAccess("BRANCH_ADMIN");
    if (!permission.authorized && !branchAccess) {
      return NextResponse.json(
        { error: permission.message },
        { status: permission.status }
      );
    }

    const actor = permission.authorized ? { organizationId: permission.organizationId, userId: permission.user.id } : { organizationId: branchAccess!.organizationId, userId: branchAccess!.user.id };
    const { id } = await params;

    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json(
        { error: "Invalid admission ID." },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();
    const validation = admissionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error:
            validation.error.issues[0]?.message || "Invalid admission details.",
        },
        { status: 400 }
      );
    }

    const { status, remarks } = validation.data;

    if (branchAccess && status !== "CONFIRMED") return NextResponse.json({error:"Branch Admin may only confirm pending admissions."},{status:403});
    const result = await prisma.$transaction(async (tx) => {
      const existingAdmission = await tx.admission.findFirst({
        where: {
          id,
          branch: {
            organizationId: actor.organizationId,
            ...(branchAccess ? {id:{in:branchAccess.branchIds},status:"ACTIVE" as const,allowAdmissionConfirmation:true,memberships:{some:{userId:actor.userId,role:"BRANCH_ADMIN" as const,status:"ACTIVE" as const,user:{status:"ACTIVE" as const}}}} : {}),
          },
          ...(branchAccess ? {student:{organizationId:actor.organizationId},status:"PENDING" as const} : {}),
        },
        select: {
          id: true,
          branchId: true,
          batchId: true,
          status: true,
          batch: {select:{branchId:true,capacity:true,status:true,course:{select:{status:true}},branch:{select:{status:true}}}},
          student: {
            select: {
              userId: true,
              user: {select:{status:true}},
            },
          },
        },
      });

      if (!existingAdmission || (branchAccess && existingAdmission.batch.branchId!==existingAdmission.branchId)) {
        throw new Error("ADMISSION_NOT_FOUND");
      }

      if (status === "CONFIRMED" && existingAdmission.status !== "CONFIRMED") {
        const batch=existingAdmission.batch;
        if(!["UPCOMING","RUNNING"].includes(batch.status)||batch.course.status!=="ACTIVE"||batch.branch.status!=="ACTIVE"||existingAdmission.student.user.status!=="ACTIVE")throw new Error("ADMISSION_INACTIVE");
        if(batch.capacity!==null&&await tx.admission.count({where:{batchId:existingAdmission.batchId,id:{not:id},status:{in:["PENDING","CONFIRMED"]}}})>=batch.capacity)throw new Error("BATCH_FULL");
      }
      if (status === "CONFIRMED") {
        const membership = await tx.branchMembership.findUnique({
          where: {
            branchId_userId: {
              branchId: existingAdmission.branchId,
              userId: existingAdmission.student.userId,
            },
          },
        });

        if (membership?.status === "SUSPENDED") throw new Error("MEMBERSHIP_SUSPENDED");
        if (membership && membership.role !== "STUDENT") {
          throw new Error("MEMBERSHIP_ROLE_CONFLICT");
        }
      }

      const updatedAdmission = await tx.admission.update({
        where: { id },
        data: {
          status,
          remarks: remarks?.trim() || null,
        },
        include: {
          student: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  phone: true,
                  status: true,
                },
              },
            },
          },
          batch: { include: { course: true } },
          branch: true,
        },
      });

      if (status === "CONFIRMED") {
        await tx.branchMembership.upsert({
          where: {
            branchId_userId: {
              branchId: existingAdmission.branchId,
              userId: existingAdmission.student.userId,
            },
          },
          create: {
            branchId: existingAdmission.branchId,
            userId: existingAdmission.student.userId,
            role: "STUDENT",
          },
          update: {status:"ACTIVE"},
        });
      }

      await tx.auditLog.create({data:{organizationId:actor.organizationId,actorId:actor.userId,action:`ADMISSION_${status}`,entity:"Admission",entityId:id}});
      if(existingAdmission.status!==status)await tx.notification.create({data:{organizationId:actor.organizationId,userId:existingAdmission.student.userId,title:"Admission status updated",body:`Your admission is now ${status}. Open My Courses for details.`}});
      return updatedAdmission;
    }, {isolationLevel:"Serializable"});

    return NextResponse.json({
      message: "Admission updated successfully!",
      admission: result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (["ADMISSION_INACTIVE","BATCH_FULL","MEMBERSHIP_SUSPENDED"].includes(error.message)) return NextResponse.json({error:"Cannot confirm: batch unavailable, full, or account suspended."},{status:409});
      if (error.message === "ADMISSION_NOT_FOUND") {
        return NextResponse.json(
          { error: "Admission not found." },
          { status: 404 }
        );
      }

      if (error.message === "MEMBERSHIP_ROLE_CONFLICT") {
        return NextResponse.json(
          {
            error:
              "This user already has another role in this training centre.",
          },
          { status: 409 }
        );
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2034"
    ) {
      return NextResponse.json(
        { error: "Admission changed concurrently. Please try again." },
        { status: 409 }
      );
    }

    console.error("Admission update error:", error);

    return NextResponse.json(
      { error: "Something went wrong while updating admission." },
      { status: 500 }
    );
  }
}

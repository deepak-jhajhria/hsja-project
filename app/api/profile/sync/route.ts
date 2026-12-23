
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit } from "@/lib/security/rate-limit";

export async function POST() {
  try {
    const { data: session } = await auth.getSession();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const rate = await consumeRateLimit({ key: `profile-sync:${session.user.id}`, limit: 12, windowMs: 15 * 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json({ success: false, message: "Too many requests. Please try again later." }, { status: 429 });
    }

    const authUserId = session.user.id;
    const email = session.user.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Your authentication account does not have an email address.",
        },
        { status: 400 }
      );
    }

    // Never link an unverified authentication email to an HSJA account.
    if (session.user.emailVerified !== true) {
      return NextResponse.json(
        {
          success: false,
          message: "Please verify your email address before accessing the HSJA portal.",
          code: "EMAIL_NOT_VERIFIED",
        },
        { status: 403 }
      );
    }

    const user = await prisma.$transaction(
      async (tx) => {
        // If this Auth account is already linked, reuse its HSJA user.
        const linkedUser = await tx.user.findUnique({
          where: {
            authUserId,
          },
        });

        if (linkedUser) {
          return linkedUser;
        }

        // Find the pre-registered HSJA account by verified email.
        const existingUser = await tx.user.findFirst({
          where: {
            email: {
              equals: email,
              mode: "insensitive",
            },
          },
        });

        // Do not create an unregistered HSJA account through profile sync.
        if (!existingUser) {
          throw new Error("HSJA_ACCOUNT_NOT_FOUND");
        }

        if (existingUser.status !== "ACTIVE") {
          throw new Error("HSJA_ACCOUNT_INACTIVE");
        }

        // Never overwrite an account already linked to another Auth identity.
        if (
          existingUser.authUserId &&
          existingUser.authUserId !== authUserId
        ) {
          throw new Error("HSJA_ACCOUNT_ALREADY_LINKED");
        }

        // Link the verified Auth identity to the existing HSJA user.
        return tx.user.update({
          where: {
            id: existingUser.id,
          },
          data: {
            authUserId,
          },
        });
      },
      {
        isolationLevel: "Serializable",
      }
    );

    const profile = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        status: true,
        organizationRoles: {
          select: {
            role: true,
          },
        },
        studentProfile: {
          select: {
            id: true,
            admissionNo: true,
          },
        },
        branchMemberships: {
          where: {
            role: "STUDENT",
            status: "ACTIVE",
            branch: {
              status: "ACTIVE",
            },
          },
          select: {
            branchId: true,
          },
        },
      },
    });

    let role = "NONE";

    if (profile?.status === "ACTIVE") {
      const isAdmin = profile.organizationRoles.some(
        (item) =>
          item.role === "SUPER_ADMIN" ||
          item.role === "CENTRAL_ADMIN"
      );

      const isStudent =
        !!profile.studentProfile &&
        profile.branchMemberships.length > 0;

      if (isAdmin) {
        role = "ADMIN";
      } else if (isStudent) {
        role = "STUDENT";
      }
    }

    return NextResponse.json({
      success: true,
      message: "HSJA profile synchronized",
      role,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "HSJA_ACCOUNT_NOT_FOUND") {
        return NextResponse.json(
          {
            success: false,
            message:
              "No HSJA registration was found with this email. Please contact your training centre.",
          },
          { status: 404 }
        );
      }

      if (error.message === "HSJA_ACCOUNT_INACTIVE") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Your HSJA account is inactive. Please contact your training centre.",
          },
          { status: 403 }
        );
      }

      if (error.message === "HSJA_ACCOUNT_ALREADY_LINKED") {
        return NextResponse.json(
          {
            success: false,
            message:
              "This HSJA account is already linked to another login identity. Please contact the administrator.",
          },
          { status: 409 }
        );
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error
    ) {
      if (error.code === "P2002") {
        return NextResponse.json(
          {
            success: false,
            message:
              "This login identity is already linked. Please sign in again.",
          },
          { status: 409 }
        );
      }

      if (error.code === "P2034") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Account linking is being processed. Please try signing in again.",
          },
          { status: 409 }
        );
      }
    }

    console.error("Profile sync error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Profile synchronization failed",
      },
      { status: 500 }
    );
  }
}

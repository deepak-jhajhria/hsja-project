// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  checkStudentPermission: vi.fn(),
  studentProfileFindUnique: vi.fn(),
  paymentFindMany: vi.fn(),
}));

vi.mock("../../lib/auth/student-permissions", () => ({
  checkStudentPermission: mocks.checkStudentPermission,
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return { ...actual, connection: vi.fn().mockResolvedValue(undefined) };
});

vi.mock("../../lib/prisma", () => ({
  prisma: {
    studentProfile: { findUnique: mocks.studentProfileFindUnique },
    payment: { findMany: mocks.paymentFindMany },
  },
}));

import { GET as getStudentDashboard } from "../../app/api/student/dashboard/route";
import { GET as getStudentPayments } from "../../app/api/student/payments/route";

const studentPermission = {
  authorized: true,
  user: {
    id: "student-user-1",
    name: "HSJA Test Student",
    email: "student@example.test",
    status: "ACTIVE",
    studentProfile: { id: "student-profile-1" },
    branchIds: ["branch-1", "branch-2"],
  },
};

const profile = {
  admissionNo: "HSJA-TEST-001",
  dateOfBirth: null,
  gender: null,
  fatherName: null,
  motherName: null,
  address: null,
  city: null,
  district: null,
  state: null,
  postalCode: null,
  qualification: null,
  user: { phone: "9876543210" },
  admissions: [],
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.checkStudentPermission.mockResolvedValue(studentPermission);
  mocks.studentProfileFindUnique.mockResolvedValue(profile);
  mocks.paymentFindMany.mockResolvedValue([]);
});

describe("student dashboard tenant boundary", () => {
  it("does not read a student profile when permission is denied", async () => {
    mocks.checkStudentPermission.mockResolvedValue({
      authorized: false,
      status: 403,
      message: "Access denied",
    });

    const response = await getStudentDashboard();

    expect(response.status).toBe(403);
    expect(mocks.studentProfileFindUnique).not.toHaveBeenCalled();
  });

  it("limits admissions to the student's verified active centre memberships", async () => {
    const response = await getStudentDashboard();

    expect(response.status).toBe(200);
    expect(mocks.studentProfileFindUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "student-profile-1" },
      select: expect.objectContaining({
        admissions: expect.objectContaining({
          where: {
            branchId: { in: ["branch-1", "branch-2"] },
            branch: { status: "ACTIVE" },
          },
        }),
      }),
    }));
    const body = await response.json();
    expect(body).toMatchObject({
      success: true,
      student: { admissionNo: "HSJA-TEST-001" },
      summary: { totalCourses: 0 },
      admissions: [],
    });
  });

  it("fails closed with an empty centre allow-list", async () => {
    mocks.checkStudentPermission.mockResolvedValue({
      ...studentPermission,
      user: { ...studentPermission.user, branchIds: [] },
    });

    await getStudentDashboard();

    expect(mocks.studentProfileFindUnique).toHaveBeenCalledWith(expect.objectContaining({
      select: expect.objectContaining({
        admissions: expect.objectContaining({
          where: {
            branchId: { in: [] },
            branch: { status: "ACTIVE" },
          },
        }),
      }),
    }));
  });
});

describe("student payment tenant boundary", () => {
  it("does not read payment records when permission is denied", async () => {
    mocks.checkStudentPermission.mockResolvedValue({
      authorized: false,
      status: 403,
      message: "Access denied",
    });

    const response = await getStudentPayments();

    expect(response.status).toBe(403);
    expect(mocks.paymentFindMany).not.toHaveBeenCalled();
  });

  it("limits payment history to the student's verified active centre memberships", async () => {
    const response = await getStudentPayments();

    expect(response.status).toBe(200);
    expect(mocks.paymentFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        admission: {
          studentId: "student-profile-1",
          branchId: { in: ["branch-1", "branch-2"] },
          branch: { status: "ACTIVE" },
        },
      },
    }));
    expect(await response.json()).toMatchObject({ success: true, payments: [] });
  });

  it("fails closed when the verified centre allow-list is empty", async () => {
    mocks.checkStudentPermission.mockResolvedValue({
      ...studentPermission,
      user: { ...studentPermission.user, branchIds: [] },
    });

    await getStudentPayments();

    expect(mocks.paymentFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        admission: {
          studentId: "student-profile-1",
          branchId: { in: [] },
          branch: { status: "ACTIVE" },
        },
      },
    }));
  });
});

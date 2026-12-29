// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  checkApiPermission: vi.fn(),
  checkStudentPermission: vi.fn(),
  checkBranchAccess: vi.fn(),
  paymentFindFirst: vi.fn(),
  paymentFindMany: vi.fn(),
  refundCreate: vi.fn(),
  refundUpdateMany: vi.fn(),
  refundFindFirst: vi.fn(),
  auditCreate: vi.fn(),
  branchFindFirst: vi.fn(),
  batchFindFirst: vi.fn(),
  userCreate: vi.fn(),
  studentProfileCreate: vi.fn(),
  admissionCreate: vi.fn(),
  auditCreateMany: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("../../lib/auth/api-permissions", () => ({
  checkApiPermission: mocks.checkApiPermission,
}));
vi.mock("../../lib/auth/student-permissions", () => ({
  checkStudentPermission: mocks.checkStudentPermission,
}));
vi.mock("../../lib/auth/branch-access", () => ({
  checkBranchAccess: mocks.checkBranchAccess,
}));
vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return { ...actual, connection: vi.fn().mockResolvedValue(undefined) };
});

vi.mock("../../lib/prisma", () => ({
  prisma: {
    payment: {
      findFirst: mocks.paymentFindFirst,
      findMany: mocks.paymentFindMany,
    },
    paymentRefund: {
      create: mocks.refundCreate,
      updateMany: mocks.refundUpdateMany,
      findFirst: mocks.refundFindFirst,
    },
    auditLog: {
      create: mocks.auditCreate,
      createMany: mocks.auditCreateMany,
    },
    branch: { findFirst: mocks.branchFindFirst },
    batch: { findFirst: mocks.batchFindFirst },
    user: { create: mocks.userCreate },
    studentProfile: { create: mocks.studentProfileCreate },
    admission: { create: mocks.admissionCreate },
    $transaction: mocks.transaction,
  },
}));

import { POST as createRefund } from "../../app/api/refunds/route";
import { PATCH as updateRefund } from "../../app/api/refunds/[id]/route";
import { GET as getStudentPayments } from "../../app/api/student/payments/route";
import { POST as branchRegisterStudent } from "../../app/api/branch/register-student/route";

const orgPermission = {
  authorized: true,
  organizationId: "org-1",
  user: { id: "admin-1" },
};
const studentPermission = {
  authorized: true,
  user: { id: "student-user-1", studentProfile: { id: "student-profile-1" }, branchIds: ["branch-1", "branch-2"] },
};
const branchPermission = {
  organizationId: "org-1",
  branchIds: ["branch-1", "branch-2"],
  user: { id: "branch-admin-1" },
};

function request(path: string, method: string, body?: unknown) {
  return new Request(`https://hsja.test${path}`, {
    method,
    headers: { "content-type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

function refundTransaction() {
  const tx = {
    payment: { findFirst: mocks.paymentFindFirst },
    paymentRefund: {
      create: mocks.refundCreate,
      updateMany: mocks.refundUpdateMany,
      findFirst: mocks.refundFindFirst,
    },
    auditLog: {
      create: mocks.auditCreate,
      createMany: mocks.auditCreateMany,
    },
    branch: { findFirst: mocks.branchFindFirst },
    batch: { findFirst: mocks.batchFindFirst },
    user: { create: mocks.userCreate },
    studentProfile: { create: mocks.studentProfileCreate },
    admission: { create: mocks.admissionCreate },
  };
  mocks.transaction.mockImplementation(async (callback: (client: typeof tx) => unknown) => callback(tx));
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.checkApiPermission.mockResolvedValue(orgPermission);
  mocks.checkStudentPermission.mockResolvedValue(studentPermission);
  mocks.checkBranchAccess.mockResolvedValue(branchPermission);
  mocks.paymentFindFirst.mockResolvedValue({
    id: "payment-1",
    amount: "100.00",
    status: "COMPLETED",
    refunds: [],
  });
  mocks.refundCreate.mockResolvedValue({ id: "refund-1", status: "PENDING" });
  mocks.refundUpdateMany.mockResolvedValue({ count: 1 });
  mocks.refundFindFirst.mockResolvedValue({ id: "refund-1", status: "COMPLETED" });
  mocks.auditCreate.mockResolvedValue({});
  mocks.paymentFindMany.mockResolvedValue([]);
  mocks.branchFindFirst.mockResolvedValue(null);
  mocks.batchFindFirst.mockResolvedValue(null);
  mocks.userCreate.mockResolvedValue({ id: "new-user" });
  mocks.studentProfileCreate.mockResolvedValue({ id: "new-student" });
  mocks.admissionCreate.mockResolvedValue({ id: "new-admission" });
  mocks.auditCreateMany.mockResolvedValue({ count: 2 });
  refundTransaction();
});

describe("refund API organisation isolation", () => {
  it("rejects unauthenticated refund creation before touching payment data", async () => {
    mocks.checkApiPermission.mockResolvedValue({
      authorized: false, status: 401, message: "Unauthorized",
    });
    const response = await createRefund(request("/api/refunds", "POST", {
      paymentId: "11111111-1111-4111-8111-111111111111",
      amount: "25",
      reason: "Duplicate payment",
    }));
    expect(response.status).toBe(401);
    expect(mocks.paymentFindFirst).not.toHaveBeenCalled();
  });

  it("scopes refund creation to the administrator's organisation", async () => {
    const response = await createRefund(request("/api/refunds", "POST", {
      paymentId: "11111111-1111-4111-8111-111111111111",
      amount: "25",
      reason: "Duplicate payment",
    }));
    expect(response.status).toBe(201);
    expect(mocks.paymentFindFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        id: "11111111-1111-4111-8111-111111111111",
        admission: { branch: { organizationId: "org-1" } },
      },
    }));
    expect(mocks.refundCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ recordedById: "admin-1", paymentId: "payment-1" }),
    }));
    expect(mocks.auditCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizationId: "org-1", actorId: "admin-1" }),
    }));
  });

  it("does not create a refund when the payment belongs to another organisation", async () => {
    mocks.paymentFindFirst.mockResolvedValue(null);
    const response = await createRefund(request("/api/refunds", "POST", {
      paymentId: "22222222-2222-4222-8222-222222222222",
      amount: "25",
      reason: "Duplicate payment",
    }));
    expect(response.status).toBe(404);
    expect(mocks.refundCreate).not.toHaveBeenCalled();
    expect(mocks.auditCreate).not.toHaveBeenCalled();
  });

  it("reserves pending and completed refunds against the refundable amount", async () => {
    mocks.paymentFindFirst.mockResolvedValue({
      id: "payment-1",
      amount: "100.00",
      status: "COMPLETED",
      refunds: [{ amount: "80.00", status: "PENDING" }],
    });
    const response = await createRefund(request("/api/refunds", "POST", {
      paymentId: "11111111-1111-4111-8111-111111111111",
      amount: "25",
      reason: "Duplicate payment",
    }));
    expect(response.status).toBe(400);
    expect(mocks.refundCreate).not.toHaveBeenCalled();
  });

  it("does not allow refund creation against an incomplete payment", async () => {
    mocks.paymentFindFirst.mockResolvedValue({
      id: "payment-1", amount: "100.00", status: "PENDING", refunds: [],
    });
    const response = await createRefund(request("/api/refunds", "POST", {
      paymentId: "11111111-1111-4111-8111-111111111111",
      amount: "25",
      reason: "Duplicate payment",
    }));
    expect(response.status).toBe(400);
    expect(mocks.refundCreate).not.toHaveBeenCalled();
  });

  it("scopes refund status changes and audit writes to the same organisation", async () => {
    const response = await updateRefund(
      request("/api/refunds/refund-1", "PATCH", {
        status: "COMPLETED", referenceNumber: "BANK-REF-100",
      }),
      { params: Promise.resolve({ id: "33333333-3333-4333-8333-333333333333" }) },
    );
    expect(response.status).toBe(200);
    expect(mocks.refundUpdateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        id: "33333333-3333-4333-8333-333333333333",
        status: "PENDING",
        payment: { admission: { branch: { organizationId: "org-1" } } },
      },
    }));
    expect(mocks.auditCreate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizationId: "org-1", actorId: "admin-1" }),
    }));
  });

  it("returns not found and performs no update for a refund in another organisation", async () => {
    mocks.refundUpdateMany.mockResolvedValue({ count: 0 });
    mocks.refundFindFirst.mockResolvedValue(null);
    const response = await updateRefund(
      request("/api/refunds/refund-foreign", "PATCH", { status: "REJECTED" }),
      { params: Promise.resolve({ id: "44444444-4444-4444-8444-444444444444" }) },
    );
    expect(response.status).toBe(404);
    expect(mocks.refundUpdateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        payment: { admission: { branch: { organizationId: "org-1" } } },
      }),
    }));
    expect(mocks.auditCreate).not.toHaveBeenCalled();
  });

  it("does not process an already processed refund a second time", async () => {
    mocks.refundUpdateMany.mockResolvedValue({ count: 0 });
    mocks.refundFindFirst.mockResolvedValue({ id: "refund-1" });
    const response = await updateRefund(
      request("/api/refunds/refund-1", "PATCH", { status: "REJECTED" }),
      { params: Promise.resolve({ id: "55555555-5555-4555-8555-555555555555" }) },
    );
    expect(response.status).toBe(409);
    expect(mocks.auditCreate).not.toHaveBeenCalled();
  });
});

describe("student payment API ownership boundary", () => {
  it("does not query payment history for an unauthorised student", async () => {
    mocks.checkStudentPermission.mockResolvedValue({
      authorized: false, status: 403, message: "Access denied",
    });
    const response = await getStudentPayments();
    expect(response.status).toBe(403);
    expect(mocks.paymentFindMany).not.toHaveBeenCalled();
  });

  it("queries only admissions owned by the authenticated student's profile", async () => {
    const response = await getStudentPayments();
    expect(response.status).toBe(200);
    expect(mocks.paymentFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { admission: { studentId: "student-profile-1", branchId: { in: ["branch-1", "branch-2"] }, branch: { status: "ACTIVE" } } },
    }));
    const body = await response.json();
    expect(body).toMatchObject({ success: true, payments: [] });
  });
});

describe("branch student registration API boundary", () => {
  const body = {
    requestId: "66666666-6666-4666-8666-666666666666",
    batchId: "77777777-7777-4777-8777-777777777777",
    name: "Test Student",
    email: "student@example.test",
    phone: "9876543210",
    qualification: "12th",
    remarks: "Test admission request",
    consent: "yes",
  };

  it("rejects registration when branch access is absent", async () => {
    mocks.checkBranchAccess.mockResolvedValue(null);
    const response = await branchRegisterStudent(request("/api/branch/register-student", "POST", body));
    expect(response.status).toBe(403);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("requires the selected batch to belong to one of the admin's active organisation centres", async () => {
    const response = await branchRegisterStudent(request("/api/branch/register-student", "POST", body));
    expect(response.status).toBe(409);
    expect(mocks.transaction).toHaveBeenCalledOnce();
    expect(mocks.batchFindFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        id: body.batchId,
        branch: expect.objectContaining({
          id: { in: ["branch-1", "branch-2"] },
          organizationId: "org-1",
          status: "ACTIVE",
        }),
      }),
    }));
    expect(mocks.userCreate).not.toHaveBeenCalled();
    expect(mocks.studentProfileCreate).not.toHaveBeenCalled();
    expect(mocks.admissionCreate).not.toHaveBeenCalled();
  });
});

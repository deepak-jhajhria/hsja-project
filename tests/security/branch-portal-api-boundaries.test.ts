// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  checkBranchAccess: vi.fn(),
  checkApiPermission: vi.fn(),
  batchFindFirst: vi.fn(),
  academicQuizFindFirst: vi.fn(),
  academicQuizCreate: vi.fn(),
  academicQuizUpdate: vi.fn(),
  learningSubmissionFindFirst: vi.fn(),
  learningSubmissionUpdate: vi.fn(),
  writtenExamFindFirst: vi.fn(),
  writtenExamCreate: vi.fn(),
  writtenExamUpdate: vi.fn(),
  writtenAttemptFindFirst: vi.fn(),
  writtenAttemptUpdateMany: vi.fn(),
  staffTaskFindFirst: vi.fn(),
  staffTaskCreate: vi.fn(),
  staffTaskUpdate: vi.fn(),
  branchMembershipFindFirst: vi.fn(),
  auditLogCreate: vi.fn(),
  consumeRateLimit: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("../../lib/auth/branch-access", () => ({
  checkBranchAccess: mocks.checkBranchAccess,
}));
vi.mock("../../lib/auth/api-permissions", () => ({
  checkApiPermission: mocks.checkApiPermission,
}));
vi.mock("../../lib/security/rate-limit", () => ({
  consumeRateLimit: mocks.consumeRateLimit,
}));
vi.mock("../../lib/prisma", () => ({
  prisma: {
    batch: { findFirst: mocks.batchFindFirst },
    academicQuiz: {
      findFirst: mocks.academicQuizFindFirst,
      create: mocks.academicQuizCreate,
      update: mocks.academicQuizUpdate,
    },
    learningSubmission: {
      findFirst: mocks.learningSubmissionFindFirst,
      update: mocks.learningSubmissionUpdate,
    },
    writtenExam: {
      findFirst: mocks.writtenExamFindFirst,
      create: mocks.writtenExamCreate,
      update: mocks.writtenExamUpdate,
    },
    writtenAttempt: {
      findFirst: mocks.writtenAttemptFindFirst,
      updateMany: mocks.writtenAttemptUpdateMany,
    },
    staffTask: {
      findFirst: mocks.staffTaskFindFirst,
      create: mocks.staffTaskCreate,
      update: mocks.staffTaskUpdate,
    },
    branchMembership: { findFirst: mocks.branchMembershipFindFirst },
    auditLog: { create: mocks.auditLogCreate },
    $transaction: mocks.transaction,
  },
}));

import { POST as updateQuiz } from "../../app/api/teacher/quizzes/route";
import { POST as updateLearning } from "../../app/api/teacher/learning/route";
import { POST as updateWrittenExam } from "../../app/api/teacher/written-exams/route";
import { POST as updateStaffTask } from "../../app/api/staff/tasks/route";
import { POST as manageAdminStaffTask } from "../../app/api/admin/staff-tasks/route";

const teacherPermission = {
  organizationId: "org-1",
  branchIds: ["branch-1"],
  user: { id: "teacher-1" },
};
const staffPermission = {
  organizationId: "org-1",
  branchIds: ["branch-1"],
  user: { id: "staff-1" },
};
const adminPermission = {
  authorized: true,
  organizationId: "org-1",
  user: { id: "admin-1" },
};

const teacherBatchScope = {
  branchId: { in: ["branch-1"] },
  branch: {
    organizationId: "org-1",
    status: "ACTIVE",
    memberships: {
      some: {
        userId: "teacher-1",
        role: "TEACHER",
        status: "ACTIVE",
        user: { status: "ACTIVE" },
      },
    },
  },
  teachers: { some: { teacherId: "teacher-1" } },
};
const teacherLearningBatchScope = {
  ...teacherBatchScope,
  status: { in: ["RUNNING", "UPCOMING"] },
};

function request(path: string, body: unknown) {
  return new Request(`https://hsja.test${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function transactionClient() {
  return {
    batch: { findFirst: mocks.batchFindFirst },
    academicQuiz: {
      findFirst: mocks.academicQuizFindFirst,
      create: mocks.academicQuizCreate,
      update: mocks.academicQuizUpdate,
    },
    learningSubmission: {
      findFirst: mocks.learningSubmissionFindFirst,
      update: mocks.learningSubmissionUpdate,
    },
    writtenExam: {
      findFirst: mocks.writtenExamFindFirst,
      create: mocks.writtenExamCreate,
      update: mocks.writtenExamUpdate,
    },
    writtenAttempt: {
      findFirst: mocks.writtenAttemptFindFirst,
      updateMany: mocks.writtenAttemptUpdateMany,
    },
    staffTask: {
      findFirst: mocks.staffTaskFindFirst,
      create: mocks.staffTaskCreate,
      update: mocks.staffTaskUpdate,
    },
    branchMembership: { findFirst: mocks.branchMembershipFindFirst },
    auditLog: { create: mocks.auditLogCreate },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.checkBranchAccess.mockResolvedValue(teacherPermission);
  mocks.checkApiPermission.mockResolvedValue(adminPermission);
  mocks.batchFindFirst.mockResolvedValue(null);
  mocks.academicQuizFindFirst.mockResolvedValue(null);
  mocks.learningSubmissionFindFirst.mockResolvedValue(null);
  mocks.writtenExamFindFirst.mockResolvedValue(null);
  mocks.writtenAttemptFindFirst.mockResolvedValue(null);
  mocks.staffTaskFindFirst.mockResolvedValue(null);
  mocks.branchMembershipFindFirst.mockResolvedValue(null);
  mocks.consumeRateLimit.mockResolvedValue({ allowed: true, resetAt: new Date(Date.now() + 60_000) });
  mocks.transaction.mockImplementation(async (callback: (tx: ReturnType<typeof transactionClient>) => unknown) =>
    callback(transactionClient()),
  );
});

describe("teacher API centre and batch boundaries", () => {
  it("does not access quiz records without teacher access", async () => {
    mocks.checkBranchAccess.mockResolvedValue(null);
    const response = await updateQuiz(request("/api/teacher/quizzes", {
      action: "archive",
      id: "11111111-1111-4111-8111-111111111111",
    }));
    expect(response.status).toBe(403);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("scopes quiz archive to an active assigned batch in the teacher's centres", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    const response = await updateQuiz(request("/api/teacher/quizzes", { action: "archive", id }));
    expect(response.status).toBe(409);
    expect(mocks.academicQuizFindFirst).toHaveBeenCalledWith({
      where: { id, batch: teacherBatchScope },
    });
    expect(mocks.academicQuizUpdate).not.toHaveBeenCalled();
  });

  it("scopes assignment grading to a submission in an active assigned batch", async () => {
    const submissionId = "22222222-2222-4222-8222-222222222222";
    const response = await updateLearning(request("/api/teacher/learning", {
      action: "grade",
      submissionId,
      score: "85",
      feedback: "Good work",
    }));
    expect(response.status).toBe(409);
    expect(mocks.learningSubmissionFindFirst).toHaveBeenCalledWith({
      where: {
        id: submissionId,
        assignment: { organizationId: "org-1", kind: "ASSIGNMENT", status: "PUBLISHED" },
        admission: {
          batch: teacherLearningBatchScope,
          status: { in: ["CONFIRMED", "COMPLETED"] },
        },
      },
      include: {
        assignment: { select: { batchId: true, branchId: true } },
        admission: { select: { batchId: true, branchId: true } },
      },
    });
    expect(mocks.learningSubmissionUpdate).not.toHaveBeenCalled();
  });

  it("scopes written-exam archive to the teacher's active assigned batch", async () => {
    const id = "33333333-3333-4333-8333-333333333333";
    const response = await updateWrittenExam(request("/api/teacher/written-exams", {
      action: "archive",
      id,
      confirm: "yes",
    }));
    expect(response.status).toBe(409);
    expect(mocks.writtenExamFindFirst).toHaveBeenCalledWith({
      where: { id, batch: teacherBatchScope, status: "PUBLISHED" },
      select: { id: true },
    });
    expect(mocks.writtenExamUpdate).not.toHaveBeenCalled();
  });
});

describe("staff task ownership boundary", () => {
  it("allows only the assigned staff member to update a task in their active centre", async () => {
    mocks.checkBranchAccess.mockResolvedValue(staffPermission);
    const id = "44444444-4444-4444-8444-444444444444";
    const response = await updateStaffTask(request("/api/staff/tasks", {
      id,
      status: "SUBMITTED",
      note: "Completed the assigned work",
    }));
    expect(response.status).toBe(409);
    expect(mocks.staffTaskFindFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        id,
        organizationId: "org-1",
        assigneeId: "staff-1",
        branch: {
          id: { in: ["branch-1"] },
          organizationId: "org-1",
          status: "ACTIVE",
          memberships: {
            some: {
              userId: "staff-1",
              role: "STAFF",
              status: "ACTIVE",
              user: { status: "ACTIVE" },
            },
          },
        },
      },
    }));
    expect(mocks.staffTaskUpdate).not.toHaveBeenCalled();
  });

  it("does not update staff tasks without active staff access", async () => {
    mocks.checkBranchAccess.mockResolvedValue(null);
    const response = await updateStaffTask(request("/api/staff/tasks", {
      id: "44444444-4444-4444-8444-444444444444",
      status: "SUBMITTED",
      note: "Completed the assigned work",
    }));
    expect(response.status).toBe(403);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
});

describe("admin staff task organisation boundary", () => {
  it("does not assign tasks to memberships outside the active organisation", async () => {
    const membershipId = "55555555-5555-4555-8555-555555555555";
    const response = await manageAdminStaffTask(request("/api/admin/staff-tasks", {
      action: "assign",
      requestId: "66666666-6666-4666-8666-666666666666",
      membershipId,
      title: "Prepare monthly report",
      body: "Compile and submit the centre report.",
      dueAt: "",
    }));
    expect(response.status).toBe(409);
    expect(mocks.branchMembershipFindFirst).toHaveBeenCalledWith({
      where: {
        id: membershipId,
        role: "STAFF",
        status: "ACTIVE",
        user: { status: "ACTIVE" },
        branch: { organizationId: "org-1", status: "ACTIVE" },
      },
    });
    expect(mocks.staffTaskCreate).not.toHaveBeenCalled();
  });

  it("rejects admin task actions without organisation admin permission", async () => {
    mocks.checkApiPermission.mockResolvedValue({
      authorized: false,
      status: 403,
      message: "Access denied",
    });
    const response = await manageAdminStaffTask(request("/api/admin/staff-tasks", {
      action: "assign",
      requestId: "66666666-6666-4666-8666-666666666666",
      membershipId: "55555555-5555-4555-8555-555555555555",
      title: "Prepare monthly report",
      body: "Compile and submit the centre report.",
      dueAt: "",
    }));
    expect(response.status).toBe(403);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });
});

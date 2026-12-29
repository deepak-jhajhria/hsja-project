// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  userFindUnique: vi.fn(),
}));

vi.mock("../../lib/auth/server", () => ({
  auth: { getSession: mocks.getSession },
}));

vi.mock("../../lib/prisma", () => ({
  prisma: { user: { findUnique: mocks.userFindUnique } },
}));

import { checkApiPermission } from "../../lib/auth/api-permissions";
import { checkBranchAccess } from "../../lib/auth/branch-access";
import { checkStudentPermission } from "../../lib/auth/student-permissions";

const session = { data: { user: { id: "auth-user-1" } } };

function activeUser(overrides: Record<string, unknown> = {}) {
  return {
    id: "user-1",
    name: "HSJA Test User",
    email: "student@example.test",
    status: "ACTIVE",
    organizationRoles: [
      { role: "CENTRAL_ADMIN", organizationId: "org-1", actionGrants: ["FINANCE"] },
    ],
    branchMemberships: [
      {
        branchId: "branch-1",
        branch: { name: "Centre 1", organizationId: "org-1" },
      },
    ],
    studentProfile: {
      id: "student-profile-1",
      admissionNo: "HSJA-STU-TEST",
      organizationId: "org-1",
    },
    ...overrides,
  };
}

beforeEach(() => {
  mocks.getSession.mockReset();
  mocks.userFindUnique.mockReset();
  mocks.getSession.mockResolvedValue(session);
  mocks.userFindUnique.mockResolvedValue(activeUser());
});

describe("organisation API permission boundary", () => {
  it("returns 401 and skips database access without a session", async () => {
    mocks.getSession.mockResolvedValue({ data: { user: null } });
    const result = await checkApiPermission(["SUPER_ADMIN", "CENTRAL_ADMIN"], "FINANCE");
    expect(result).toMatchObject({ authorized: false, status: 401 });
    expect(mocks.userFindUnique).not.toHaveBeenCalled();
  });

  it("rejects inactive organisation users", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({ status: "INACTIVE" }));
    const result = await checkApiPermission(["CENTRAL_ADMIN"], "FINANCE");
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("rejects users without one of the allowed organisation roles", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({ organizationRoles: [] }));
    const result = await checkApiPermission(["CENTRAL_ADMIN"], "FINANCE");
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("rejects ambiguous multi-organisation administrator assignments", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({
      organizationRoles: [
        { role: "CENTRAL_ADMIN", organizationId: "org-1", actionGrants: ["FINANCE"] },
        { role: "SUPER_ADMIN", organizationId: "org-2", actionGrants: null },
      ],
    }));
    const result = await checkApiPermission(["SUPER_ADMIN", "CENTRAL_ADMIN"]);
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("requires the requested action to be explicitly delegated", async () => {
    const result = await checkApiPermission(["CENTRAL_ADMIN"], "STUDENTS");
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("returns the single organisation only after role and action checks pass", async () => {
    const result = await checkApiPermission(["CENTRAL_ADMIN"], "FINANCE");
    expect(result).toMatchObject({ authorized: true, organizationId: "org-1" });
    expect(mocks.userFindUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: { authUserId: "auth-user-1" },
      select: expect.objectContaining({
        organizationRoles: expect.objectContaining({
          where: { role: { in: ["CENTRAL_ADMIN"] } },
        }),
      }),
    }));
  });
});

describe("branch-scoped staff access boundary", () => {
  it("returns no access without a session", async () => {
    mocks.getSession.mockResolvedValue({ data: { user: null } });
    expect(await checkBranchAccess("TEACHER")).toBeNull();
    expect(mocks.userFindUnique).not.toHaveBeenCalled();
  });

  it("rejects inactive users even when they have active memberships", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({ status: "SUSPENDED" }));
    expect(await checkBranchAccess("TEACHER")).toBeNull();
  });

  it("rejects users with no active membership for the requested role", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({ branchMemberships: [] }));
    expect(await checkBranchAccess("TEACHER")).toBeNull();
  });

  it("rejects memberships spanning multiple organisations", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({
      branchMemberships: [
        { branchId: "branch-1", branch: { name: "Centre 1", organizationId: "org-1" } },
        { branchId: "branch-2", branch: { name: "Centre 2", organizationId: "org-2" } },
      ],
    }));
    expect(await checkBranchAccess("TEACHER")).toBeNull();
  });

  it.each(["TEACHER", "STAFF", "BRANCH_ADMIN"] as const)(
    "queries only active %s memberships at active centres",
    async (role) => {
      await checkBranchAccess(role);
      expect(mocks.userFindUnique).toHaveBeenCalledWith(expect.objectContaining({
        select: expect.objectContaining({
          branchMemberships: {
            where: {
              role,
              status: "ACTIVE",
              branch: { status: "ACTIVE" },
            },
            select: {
              branchId: true,
              branch: { select: { name: true, organizationId: true } },
            },
          },
        }),
      }));
    },
  );

  it("returns only the one verified organisation and its assigned branch IDs", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({
      branchMemberships: [
        { branchId: "branch-1", branch: { name: "Centre 1", organizationId: "org-1" } },
        { branchId: "branch-3", branch: { name: "Centre 3", organizationId: "org-1" } },
      ],
    }));
    await expect(checkBranchAccess("TEACHER")).resolves.toMatchObject({
      organizationId: "org-1",
      branchIds: ["branch-1", "branch-3"],
    });
  });
});

describe("student profile and centre tenant isolation", () => {
  it("returns 401 and skips database access without a session", async () => {
    mocks.getSession.mockResolvedValue({ data: { user: null } });
    const result = await checkStudentPermission();
    expect(result).toMatchObject({ authorized: false, status: 401 });
    expect(mocks.userFindUnique).not.toHaveBeenCalled();
  });

  it("rejects inactive student accounts", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({ status: "INACTIVE" }));
    const result = await checkStudentPermission();
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("rejects accounts without a student profile", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({ studentProfile: null }));
    const result = await checkStudentPermission();
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("rejects accounts without active student centre memberships", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({ branchMemberships: [] }));
    const result = await checkStudentPermission();
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("fails closed when a legacy student profile has no organisation ID", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({
      studentProfile: { id: "student-profile-1", admissionNo: "HSJA-STU-TEST", organizationId: null },
    }));
    const result = await checkStudentPermission();
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("rejects a student whose active centre membership belongs to another organisation", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({
      branchMemberships: [
        { branchId: "foreign-branch", branch: { organizationId: "org-2" } },
      ],
    }));
    const result = await checkStudentPermission();
    expect(result).toMatchObject({ authorized: false, status: 403 });
  });

  it("filters mixed-organisation memberships to the student's own organisation", async () => {
    mocks.userFindUnique.mockResolvedValue(activeUser({
      branchMemberships: [
        { branchId: "own-branch-1", branch: { organizationId: "org-1" } },
        { branchId: "foreign-branch", branch: { organizationId: "org-2" } },
        { branchId: "own-branch-2", branch: { organizationId: "org-1" } },
      ],
    }));
    const result = await checkStudentPermission();
    expect(result).toMatchObject({
      authorized: true,
      user: { branchIds: ["own-branch-1", "own-branch-2"] },
    });
  });

  it("selects the student organisation and each membership centre organisation for comparison", async () => {
    await checkStudentPermission();
    expect(mocks.userFindUnique).toHaveBeenCalledWith(expect.objectContaining({
      select: expect.objectContaining({
        studentProfile: {
          select: { id: true, admissionNo: true, organizationId: true },
        },
        branchMemberships: expect.objectContaining({
          select: {
            branchId: true,
            branch: { select: { organizationId: true } },
          },
        }),
      }),
    }));
  });
});

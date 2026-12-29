// @vitest-environment node
import { describe, expect, it } from "vitest";
import { actionAllowed, adminActions, parseActionGrants } from "../../lib/auth/action-grants";
import { canViewAdminPath } from "../../lib/auth/admin-read-policy";
import { portalForRole, portalRoutes } from "../../lib/auth/portal-routes";

describe("admin action grant validation", () => {
  it("exposes a stable, unique list of supported actions", () => {
    expect(new Set(adminActions).size).toBe(adminActions.length);
    expect(adminActions).toContain("FINANCE");
    expect(adminActions).toContain("APPLICATIONS");
  });

  it("accepts a valid subset of action grants", () => {
    expect(parseActionGrants(["FINANCE", "STUDENTS"])).toEqual(["FINANCE", "STUDENTS"]);
  });

  it("accepts an empty grant list as an explicit no-access policy", () => {
    expect(parseActionGrants([])).toEqual([]);
  });

  it.each([null, undefined, "FINANCE", 7, {}, true])(
    "rejects non-array grant payloads: %s",
    (value) => expect(parseActionGrants(value)).toBeNull(),
  );

  it("rejects unsupported grant names", () => {
    expect(parseActionGrants(["SUPER_ADMIN"])).toBeNull();
  });

  it("rejects duplicate grants rather than silently normalising them", () => {
    expect(parseActionGrants(["FINANCE", "FINANCE"])).toBeNull();
  });

  it("rejects arrays longer than the supported action catalogue", () => {
    expect(parseActionGrants(Array(adminActions.length + 1).fill("FINANCE"))).toBeNull();
  });
});

describe("role-aware action authorization", () => {
  it("allows Super Admin actions independently of delegated grants", () => {
    expect(actionAllowed("SUPER_ADMIN", [], "FINANCE")).toBe(true);
    expect(actionAllowed("SUPER_ADMIN", ["INVALID"], "APPLICATIONS")).toBe(true);
  });

  it("preserves the documented legacy Central Admin null-grants policy", () => {
    expect(actionAllowed("CENTRAL_ADMIN", null, "FINANCE")).toBe(true);
    expect(actionAllowed("CENTRAL_ADMIN", null, "APPLICATIONS")).toBe(true);
  });

  it("denies every action when Central Admin has an explicit empty grant list", () => {
    for (const action of adminActions) {
      expect(actionAllowed("CENTRAL_ADMIN", [], action)).toBe(false);
    }
  });

  it("allows only explicitly delegated Central Admin actions", () => {
    expect(actionAllowed("CENTRAL_ADMIN", ["FINANCE"], "FINANCE")).toBe(true);
    expect(actionAllowed("CENTRAL_ADMIN", ["FINANCE"], "NGO")).toBe(false);
  });

  it("fails closed when Central Admin grants are malformed", () => {
    expect(actionAllowed("CENTRAL_ADMIN", ["FINANCE", "FINANCE"], "FINANCE")).toBe(false);
    expect(actionAllowed("CENTRAL_ADMIN", "FINANCE", "FINANCE")).toBe(false);
    expect(actionAllowed("CENTRAL_ADMIN", undefined, "FINANCE")).toBe(false);
  });

  it.each(["BRANCH_ADMIN", "TEACHER", "STAFF", "STUDENT", "UNKNOWN"])(
    "does not treat non-admin role %s as an organisation admin",
    (role) => {
      expect(actionAllowed(role, null, "FINANCE")).toBe(false);
      expect(actionAllowed(role, ["FINANCE"], "FINANCE")).toBe(false);
    },
  );
});

describe("admin page read policy", () => {
  it("allows the admin dashboard entry routes", () => {
    expect(canViewAdminPath("/", false, [])).toBe(true);
    expect(canViewAdminPath("/admin", false, [])).toBe(true);
  });

  it("allows Super Admin to view protected admin modules", () => {
    expect(canViewAdminPath("/admin/roles", true, [])).toBe(true);
    expect(canViewAdminPath("/admin/finance", true, [])).toBe(true);
  });

  it("denies Central Admin access to Super Admin-only modules", () => {
    for (const path of [
      "/admin/roles",
      "/admin/action-permissions",
      "/admin/branch-access",
      "/admin/audit",
      "/admin/accounts",
    ]) {
      expect(canViewAdminPath(path, false, ["FINANCE", "ORGANISATION"])).toBe(false);
    }
  });

  it("requires the matching module grant for known admin pages", () => {
    expect(canViewAdminPath("/admin/students", false, ["STUDENTS"])).toBe(true);
    expect(canViewAdminPath("/admin/students", false, ["FINANCE"])).toBe(false);
    expect(canViewAdminPath("/admin/payments", false, ["FINANCE"])).toBe(true);
    expect(canViewAdminPath("/admin/courses", false, ["EDUCATION"])).toBe(true);
  });

  it("applies the same page policy to nested routes", () => {
    expect(canViewAdminPath("/admin/students/123", false, ["STUDENTS"])).toBe(true);
    expect(canViewAdminPath("/admin/students/123", false, ["FINANCE"])).toBe(false);
  });

  it("denies unknown admin modules by default", () => {
    expect(canViewAdminPath("/admin/not-a-real-module", false, adminActions)).toBe(false);
  });

  it("denies non-admin routes except the explicitly granted identity check", () => {
    expect(canViewAdminPath("/teacher", false, adminActions)).toBe(false);
    expect(canViewAdminPath("/identity-check", false, ["STUDENTS"])).toBe(true);
    expect(canViewAdminPath("/identity-check", false, ["FINANCE"])).toBe(false);
  });

  it("requires every grant configured for multi-domain admin pages", () => {
    expect(canViewAdminPath("/admin/finance", false, ["FINANCE", "NGO"])).toBe(true);
    expect(canViewAdminPath("/admin/finance", false, ["FINANCE"])).toBe(false);
  });
});

describe("portal route registry", () => {
  it("defines a unique login and dashboard route for every supported portal role", () => {
    expect(new Set(portalRoutes.map((portal) => portal.role)).size).toBe(portalRoutes.length);
    expect(new Set(portalRoutes.map((portal) => portal.login)).size).toBe(portalRoutes.length);
    expect(new Set(portalRoutes.map((portal) => portal.home)).size).toBe(portalRoutes.length);
  });

  it.each([
    ["ADMIN", "/auth/admin", "/admin"],
    ["BRANCH_ADMIN", "/auth/branch", "/branch"],
    ["TEACHER", "/auth/teacher", "/teacher"],
    ["STAFF", "/auth/staff", "/staff"],
    ["STUDENT", "/auth/student", "/student"],
  ])("maps %s to its own portal login and dashboard", (role, login, home) => {
    expect(portalForRole(role)).toMatchObject({ role, login, home });
  });

  it("returns no portal for an unknown role", () => {
    expect(portalForRole("SUPER_ADMIN")).toBeUndefined();
    expect(portalForRole("UNKNOWN")).toBeUndefined();
  });
});

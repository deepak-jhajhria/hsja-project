import { describe, expect, it } from "vitest";
import { queryKeys } from "@/lib/query-keys";

describe("query key factory", () => {
  it("keeps dashboard query keys stable and namespaced", () => {
    expect(queryKeys.dashboard.summary()).toEqual(["hsja", "dashboard", "summary"]);
    expect(queryKeys.dashboard.monthlyCollection()).toEqual(["hsja", "dashboard", "monthly-collection"]);
  });

  it("includes record filters and identifiers in list/detail keys", () => {
    expect(queryKeys.students.list({ status: "ACTIVE", page: 2 })).toEqual([
      "hsja", "students", "list", { status: "ACTIVE", page: 2 },
    ]);
    expect(queryKeys.admissions.detail("adm-1")).toEqual(["hsja", "admissions", "detail", "adm-1"]);
    expect(queryKeys.payments.lists()).toEqual(["hsja", "payments", "list"]);
  });
});

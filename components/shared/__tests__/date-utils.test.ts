import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, getCalendarDayDifference, getDayRange } from "@/lib/date-utils";

describe("shared date utilities", () => {
  it("formats dates consistently and handles invalid values", () => {
    expect(formatDate("2026-12-29T10:00:00.000Z", "yyyy-MM-dd")).toBe("2026-12-29");
    expect(formatDate("not-a-date")).toBe("—");
    expect(formatDateTime("not-a-date")).toBe("—");
  });

  it("returns day boundaries and calendar day differences", () => {
    const range = getDayRange("2026-12-29T13:30:00.000Z");
    expect(range?.start.getHours()).toBe(0);
    expect(range?.end.getHours()).toBe(23);
    expect(getCalendarDayDifference("2026-12-29", "2027-01-02")).toBe(4);
    expect(getCalendarDayDifference("bad", "2027-01-02")).toBeNull();
  });
});

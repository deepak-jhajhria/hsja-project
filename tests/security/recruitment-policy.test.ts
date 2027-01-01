import { describe, expect, it } from "vitest";
import { canReviewJob, canBulkScheduleJob, parseInterview, normalizedPhone, validDate } from "@/lib/recruitment-policy";
import { isValidRecruitmentSettings, defaultRecruitmentSettings } from "@/lib/recruitment-settings";

describe("HSJA recruitment workflow policy", () => {
  it("allows only the published forward review transitions", () => {
    expect(canReviewJob("PENDING", "UNDER_REVIEW")).toBe(true);
    expect(canReviewJob("UNDER_REVIEW", "SHORTLISTED")).toBe(true);
    expect(canReviewJob("INTERVIEW_COMPLETED", "SELECTED")).toBe(true);
    expect(canReviewJob("SELECTED", "PENDING")).toBe(false);
    expect(canReviewJob("REJECTED", "SELECTED")).toBe(false);
    expect(canReviewJob("UNKNOWN", "PENDING")).toBe(false);
  });

  it("limits bulk interview scheduling to eligible review stages", () => {
    expect(canBulkScheduleJob("PENDING")).toBe(true);
    expect(canBulkScheduleJob("UNDER_REVIEW")).toBe(true);
    expect(canBulkScheduleJob("SHORTLISTED")).toBe(true);
    expect(canBulkScheduleJob("SELECTED")).toBe(false);
    expect(canBulkScheduleJob("REJECTED")).toBe(false);
  });

  it("normalizes Indian phone number prefixes consistently", () => {
    expect(normalizedPhone(" +91-9876543210 ")).toBe("9876543210");
    expect(normalizedPhone("+91 9876543210")).toBe("9876543210");
    expect(normalizedPhone("9876543210")).toBe("9876543210");
  });

  it("rejects impossible calendar dates", () => {
    expect(validDate("2027-01-07")).toBe(true);
    expect(validDate("2027-02-29")).toBe(false);
    expect(validDate("2027-13-01")).toBe(false);
    expect(validDate("07-01-2027")).toBe(false);
  });

  it("accepts a valid future interview time in IST", () => {
    const now = new Date("2027-01-01T00:00:00.000Z");
    expect(parseInterview("2027-01-10T10:30", "HSJA Main Office, Hisar", now)).toEqual({
      at: "2027-01-10T05:00:00.000Z",
      venue: "HSJA Main Office, Hisar",
    });
  });

  it("rejects past, malformed and excessively distant interview slots", () => {
    const now = new Date("2027-01-01T00:00:00.000Z");
    expect(parseInterview("2026-12-31T10:30", "HSJA Main Office", now)).toBeNull();
    expect(parseInterview("2027-01-10T25:30", "HSJA Main Office", now)).toBeNull();
    expect(parseInterview("2027-01-10T10:30", "x", now)).toBeNull();
    expect(parseInterview("2028-02-01T10:30", "HSJA Main Office", now)).toBeNull();
  });
});

describe("HSJA recruitment settings policy", () => {
  it("accepts the default application and interview windows", () => {
    expect(isValidRecruitmentSettings(defaultRecruitmentSettings)).toBe(true);
  });

  it("rejects an application end date that differs from the age cutoff", () => {
    expect(isValidRecruitmentSettings({
      ...defaultRecruitmentSettings,
      ageCutoffDate: "2027-01-06",
    })).toBe(false);
  });

  it("keeps the published 18–50 age range fixed", () => {
    expect(isValidRecruitmentSettings({
      ...defaultRecruitmentSettings,
      minimumAge: 17,
    })).toBe(false);
    expect(isValidRecruitmentSettings({
      ...defaultRecruitmentSettings,
      maximumAge: 51,
    })).toBe(false);
  });

  it("rejects reversed application and interview windows", () => {
    expect(isValidRecruitmentSettings({
      ...defaultRecruitmentSettings,
      applicationStartDate: "2027-01-08",
    })).toBe(false);
    expect(isValidRecruitmentSettings({
      ...defaultRecruitmentSettings,
      interviewStartDate: "2027-01-15",
    })).toBe(false);
  });
});

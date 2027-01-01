import { describe, expect, it } from "vitest";
import { canReviewJob, canBulkScheduleJob, parseInterview, normalizedPhone, validDate } from "@/lib/recruitment-policy";
import { isValidRecruitmentSettings, defaultRecruitmentSettings } from "@/lib/recruitment-settings";

describe("HSJA recruitment policy", () => {
  it("allows only valid forward job review transitions", () => {
    expect(canReviewJob("PENDING", "UNDER_REVIEW")).toBe(true);
    expect(canReviewJob("UNDER_REVIEW", "SHORTLISTED")).toBe(true);
    expect(canReviewJob("INTERVIEW_COMPLETED", "SELECTED")).toBe(true);
    expect(canReviewJob("SELECTED", "PENDING")).toBe(false);
    expect(canReviewJob("REJECTED", "SELECTED")).toBe(false);
    expect(canReviewJob("UNKNOWN", "PENDING")).toBe(false);
  });
  it("limits bulk scheduling to pending and review stages", () => {
    expect(canBulkScheduleJob("PENDING")).toBe(true);
    expect(canBulkScheduleJob("UNDER_REVIEW")).toBe(true);
    expect(canBulkScheduleJob("SHORTLISTED")).toBe(true);
    expect(canBulkScheduleJob("SELECTED")).toBe(false);
  });
  it("normalizes Indian phone prefixes", () => {
    expect(normalizedPhone(" +91-9876543210 ")).toBe("9876543210");
    expect(normalizedPhone("+91 9876543210")).toBe("9876543210");
  });
  it("rejects impossible calendar dates", () => {
    expect(validDate("2027-01-07")).toBe(true);
    expect(validDate("2027-02-29")).toBe(false);
    expect(validDate("2027-13-01")).toBe(false);
  });
  it("parses a future interview as IST", () => {
    expect(parseInterview("2027-01-10T10:30", "HSJA Main Office, Hisar", new Date("2027-01-01T00:00:00Z"))).toEqual({at:"2027-01-10T05:00:00.000Z",venue:"HSJA Main Office, Hisar"});
  });
  it("rejects invalid interview times and venues", () => {
    const now=new Date("2027-01-01T00:00:00Z");
    expect(parseInterview("2026-12-31T10:30","HSJA Office",now)).toBeNull();
    expect(parseInterview("2027-01-10T25:30","HSJA Office",now)).toBeNull();
    expect(parseInterview("2027-01-10T10:30","x",now)).toBeNull();
  });
});
describe("HSJA recruitment settings", () => {
  it("accepts the configured default date and age rules", () => expect(isValidRecruitmentSettings(defaultRecruitmentSettings)).toBe(true));
  it("requires the age cutoff to equal the closing date", () => expect(isValidRecruitmentSettings({...defaultRecruitmentSettings,ageCutoffDate:"2027-01-06"})).toBe(false));
  it("keeps the published 18-50 age range", () => {
    expect(isValidRecruitmentSettings({...defaultRecruitmentSettings,minimumAge:17})).toBe(false);
    expect(isValidRecruitmentSettings({...defaultRecruitmentSettings,maximumAge:51})).toBe(false);
  });
  it("rejects reversed application and interview windows", () => {
    expect(isValidRecruitmentSettings({...defaultRecruitmentSettings,applicationStartDate:"2027-01-08"})).toBe(false);
    expect(isValidRecruitmentSettings({...defaultRecruitmentSettings,interviewStartDate:"2027-01-15"})).toBe(false);
  });
});

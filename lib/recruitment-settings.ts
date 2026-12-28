export type RecruitmentSettings = {
  applicationStartDate: string;
  applicationEndDate: string;
  interviewStartDate: string;
  interviewEndDate: string;
  ageCutoffDate: string;
  minimumAge: number;
  maximumAge: number;
  salaryNote: string;
  enabled: boolean;
};

export const defaultRecruitmentSettings: RecruitmentSettings = {
  applicationStartDate: "2026-12-30",
  applicationEndDate: "2027-01-07",
  interviewStartDate: "2027-01-08",
  interviewEndDate: "2027-01-14",
  ageCutoffDate: "2027-01-07",
  minimumAge: 18,
  maximumAge: 50,
  salaryNote: "Salary-based employment. Post-wise remuneration will be as stated in the final approved HSJA vacancy notice and appointment terms.",
  enabled: true,
};

export function dateOnly(value: Date | string | null | undefined, fallback: string): string {
  if (typeof value === "string") return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback;
  return value instanceof Date && Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : fallback;
}

export function recruitmentSettingsFromRecord(record: Partial<{
  applicationStartDate: Date | string;
  applicationEndDate: Date | string;
  interviewStartDate: Date | string;
  interviewEndDate: Date | string;
  ageCutoffDate: Date | string;
  minimumAge: number;
  maximumAge: number;
  salaryNote: string;
  enabled: boolean;
}> | null | undefined): RecruitmentSettings {
  if (!record) return { ...defaultRecruitmentSettings };
  return {
    applicationStartDate: dateOnly(record.applicationStartDate, defaultRecruitmentSettings.applicationStartDate),
    applicationEndDate: dateOnly(record.applicationEndDate, defaultRecruitmentSettings.applicationEndDate),
    interviewStartDate: dateOnly(record.interviewStartDate, defaultRecruitmentSettings.interviewStartDate),
    interviewEndDate: dateOnly(record.interviewEndDate, defaultRecruitmentSettings.interviewEndDate),
    ageCutoffDate: dateOnly(record.ageCutoffDate, defaultRecruitmentSettings.ageCutoffDate),
    minimumAge: Number.isInteger(record.minimumAge) ? record.minimumAge! : defaultRecruitmentSettings.minimumAge,
    maximumAge: Number.isInteger(record.maximumAge) ? record.maximumAge! : defaultRecruitmentSettings.maximumAge,
    salaryNote: typeof record.salaryNote === "string" && record.salaryNote.trim() ? record.salaryNote : defaultRecruitmentSettings.salaryNote,
    enabled: record.enabled !== false,
  };
}

export function isValidRecruitmentSettings(settings: RecruitmentSettings): boolean {
  const date = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(`${value}T00:00:00.000Z`)) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;
  return date(settings.applicationStartDate)
    && date(settings.applicationEndDate)
    && date(settings.interviewStartDate)
    && date(settings.interviewEndDate)
    && date(settings.ageCutoffDate)
    && settings.applicationStartDate <= settings.applicationEndDate
    && settings.ageCutoffDate === settings.applicationEndDate
    && settings.interviewStartDate <= settings.interviewEndDate
    && Number.isInteger(settings.minimumAge)
    && Number.isInteger(settings.maximumAge)
    && settings.minimumAge === 18
    && settings.maximumAge === 50
    && typeof settings.enabled === "boolean"
    && typeof settings.salaryNote === "string"
    && settings.salaryNote.trim().length >= 10
    && settings.salaryNote.length <= 600;
}

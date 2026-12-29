export const queryKeys = {
  all: ["hsja"] as const,
  dashboard: {
    all: ["hsja", "dashboard"] as const,
    summary: () => ["hsja", "dashboard", "summary"] as const,
    monthlyCollection: () => ["hsja", "dashboard", "monthly-collection"] as const,
    centreOverview: (organizationId: string) => ["hsja", "dashboard", "centre-overview", organizationId] as const,
  },
  students: {
    all: ["hsja", "students"] as const,
    lists: () => ["hsja", "students", "list"] as const,
    list: (filters: Record<string, string | number | boolean | undefined>) => ["hsja", "students", "list", filters] as const,
    detail: (studentId: string) => ["hsja", "students", "detail", studentId] as const,
  },
  admissions: {
    all: ["hsja", "admissions"] as const,
    lists: () => ["hsja", "admissions", "list"] as const,
    list: (filters: Record<string, string | number | boolean | undefined>) => ["hsja", "admissions", "list", filters] as const,
    detail: (admissionId: string) => ["hsja", "admissions", "detail", admissionId] as const,
  },
  payments: {
    all: ["hsja", "payments"] as const,
    lists: () => ["hsja", "payments", "list"] as const,
    list: (filters: Record<string, string | number | boolean | undefined>) => ["hsja", "payments", "list", filters] as const,
  },
} as const;

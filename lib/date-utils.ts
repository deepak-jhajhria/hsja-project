import {
  differenceInCalendarDays,
  endOfDay,
  format,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";

function asDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const date = typeof value === "string" ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

export function formatDate(
  value: Date | string | null | undefined,
  pattern = "dd MMM yyyy",
): string {
  const date = asDate(value);
  return date ? format(date, pattern) : "—";
}

export function formatDateTime(value: Date | string | null | undefined): string {
  return formatDate(value, "dd MMM yyyy, hh:mm a");
}

export function toDateInput(value: Date | string | null | undefined): string {
  return formatDate(value, "yyyy-MM-dd");
}

export function getDayRange(
  value: Date | string | null | undefined,
): { start: Date; end: Date } | null {
  const date = asDate(value);
  if (!date) return null;
  return { start: startOfDay(date), end: endOfDay(date) };
}

export function getCalendarDayDifference(
  start: Date | string | null | undefined,
  end: Date | string | null | undefined,
): number | null {
  const startDate = asDate(start);
  const endDate = asDate(end);
  if (!startDate || !endDate) return null;
  return differenceInCalendarDays(endDate, startDate);
}

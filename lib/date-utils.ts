import { format, isValid, parseISO } from "date-fns";

export function formatDate(value: Date | string | null | undefined, pattern = "dd MMM yyyy") {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  return isValid(date) ? format(date, pattern) : "—";
}

export function formatDateTime(value: Date | string | null | undefined) {
  return formatDate(value, "dd MMM yyyy, hh:mm a");
}

export function toDateInput(value: Date | string | null | undefined) {
  return formatDate(value, "yyyy-MM-dd");
}

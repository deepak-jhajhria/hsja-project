"use client";

import { DayPicker } from "react-day-picker";

export function DatePicker({
  value,
  onChange,
  disabled,
  fromDate,
  toDate,
}: {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  disabled?: boolean;
  fromDate?: Date;
  toDate?: Date;
}) {
  return (
    <DayPicker
      mode="single"
      selected={value}
      onSelect={onChange}
      disabled={[...(disabled ? [true] : []), ...(fromDate ? [{ before: fromDate }] : []), ...(toDate ? [{ after: toDate }] : [])]}
      startMonth={fromDate}
      endMonth={toDate}
      className="hsja-date-picker rounded-xl border border-border bg-card p-4 shadow-sm"
      showOutsideDays
    />
  );
}

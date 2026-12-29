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
      disabled={disabled ? true : undefined}
      startMonth={fromDate}
      endMonth={toDate}
      className="rounded-lg border bg-card p-3"
      showOutsideDays
    />
  );
}

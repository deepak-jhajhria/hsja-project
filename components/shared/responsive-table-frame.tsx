import type { ReactNode } from "react";

export function ResponsiveTableFrame({
  children,
  minWidth = "42rem",
  label = "Scrollable data table",
}: {
  children: ReactNode;
  minWidth?: string;
  label?: string;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-xl border border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div style={{ minWidth }}>{children}</div>
    </div>
  );
}

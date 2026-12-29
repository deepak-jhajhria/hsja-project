import type { ReactNode } from "react";

export function EmptyState({
  title = "No records found",
  description,
  icon,
  action,
}: {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center">
      {icon ? <div className="mb-1 grid size-12 place-items-center rounded-full bg-background text-primary shadow-sm">{icon}</div> : null}
      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
      {description ? <p className="max-w-md text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}

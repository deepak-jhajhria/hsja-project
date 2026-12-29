import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

export function FormField({ id, label, description, error, children, className = "" }: {
  id: string;
  label: string;
  description?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={"grid min-w-0 gap-1.5 " + className}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {description ? <p className="text-xs leading-relaxed text-muted-foreground">{description}</p> : null}
      {error ? <p className="text-xs font-medium text-destructive" role="alert">{error}</p> : null}
    </div>
  );
}

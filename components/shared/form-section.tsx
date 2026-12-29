import type { ReactNode } from "react";

export function FormSection({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={`grid min-w-0 gap-4 border-0 p-0 ${className}`}>
      <legend className="text-base font-semibold">{title}</legend>
      {description ? <p className="-mt-3 text-sm text-muted-foreground">{description}</p> : null}
      <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

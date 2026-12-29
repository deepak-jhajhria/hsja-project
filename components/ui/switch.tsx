import * as React from "react";
import { cn } from "cn";

function Switch({ className, checked, defaultChecked, onChange, disabled, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <label className={cn("relative inline-flex min-h-6 min-w-11 items-center", disabled && "cursor-not-allowed opacity-50")}>
      <input
        {...props}
        type="checkbox"
        role="switch"
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange}
        disabled={disabled}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none h-6 w-11 rounded-full border border-transparent bg-muted transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring/40 peer-disabled:opacity-50",
          "after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-background after:shadow-sm after:transition-transform peer-checked:after:translate-x-5",
          className,
        )}
      />
    </label>
  );
}

export { Switch };

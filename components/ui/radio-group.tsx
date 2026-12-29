import * as React from "react";
import { cn } from "cn";

type RadioOption = {
  value: string;
  label: React.ReactNode;
  description?: string;
  disabled?: boolean;
};

function RadioGroup({
  name,
  value,
  defaultValue,
  onValueChange,
  options,
  orientation = "vertical",
  disabled = false,
  className,
}: {
  name: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: RadioOption[];
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  className?: string;
}) {
  const generatedName = React.useId();
  const groupName = name || generatedName;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("grid gap-3", orientation === "horizontal" && "grid-cols-1 sm:grid-cols-2", className)}
    >
      {options.map((option) => (
        <label key={option.value} className={cn("flex min-w-0 items-start gap-2.5 text-sm", (disabled || option.disabled) ? "cursor-not-allowed opacity-50" : "cursor-pointer")}>
          <input
            type="radio"
            name={groupName}
            value={option.value}
            checked={value === undefined ? undefined : value === option.value}
            defaultChecked={defaultValue === option.value}
            disabled={disabled || option.disabled}
            onChange={(event) => {
              if (event.target.checked) onValueChange?.(option.value);
            }}
            className="mt-0.5 size-4 shrink-0 accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          <span className="grid min-w-0 gap-0.5">
            <span className="font-medium">{option.label}</span>
            {option.description ? <span className="text-xs text-muted-foreground">{option.description}</span> : null}
          </span>
        </label>
      ))}
    </div>
  );
}

export { RadioGroup };

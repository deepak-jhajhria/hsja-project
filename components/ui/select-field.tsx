"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";

type Option = { label: string; value: string; disabled?: boolean };

export function SelectField({ id, name, label, options, defaultValue, value, onValueChange, placeholder = "Select an option", required, description, className }: {
  id: string;
  name: string;
  label: string;
  options: Option[];
  defaultValue?: string;
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  required?: boolean;
  description?: string;
  className?: string;
}) {
  const selectedValue = value ?? defaultValue ?? "";
  const selectedLabel = options.find((option) => option.value === selectedValue)?.label;

  return (
    <FormField id={id} label={label} description={description} className={className}>
      <Select name={name} defaultValue={defaultValue || undefined} value={value === "" ? null : value} onValueChange={onValueChange} required={required}>
        <SelectTrigger id={id} className="w-full"><SelectValue placeholder={placeholder}>{selectedLabel}</SelectValue></SelectTrigger>
        <SelectContent>
          {options.map((option) => <SelectItem key={option.value} value={option.value} disabled={option.disabled}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </FormField>
  );
}

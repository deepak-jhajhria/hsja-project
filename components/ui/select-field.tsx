"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormField } from "@/components/ui/form-field";

type Option = { label: string; value: string; disabled?: boolean };

export function SelectField({ id, name, label, options, defaultValue, placeholder = "Select an option", required, description, className }: {
  id: string;
  name: string;
  label: string;
  options: Option[];
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  description?: string;
  className?: string;
}) {
  return (
    <FormField id={id} label={label} description={description} className={className}>
      <Select name={name} defaultValue={defaultValue || undefined} required={required}>
        <SelectTrigger id={id} className="w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
        <SelectContent>
          {options.map((option) => <SelectItem key={option.value} value={option.value} disabled={option.disabled}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </FormField>
  );
}

import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  onClear,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
  className?: string;
}) {
  return (
    <div className={`relative w-full min-w-0 ${className}`}>
      <Input
        type="text"
        role="searchbox"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-11 w-full px-3.5 pr-10 text-sm"
      />
      {value && onClear ? (
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Clear search" onClick={onClear} className="absolute right-1 top-1/2 -translate-y-1/2">
          <X aria-hidden="true" className="size-4" />
        </Button>
      ) : null}
    </div>
  );
}

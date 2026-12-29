import type { ReactNode } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search records...",
  filters,
  actions,
  onReset,
}: {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
  onReset?: () => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center">
        {onSearchChange ? (
          <div className="relative w-full min-w-0 md:w-[min(100%,26rem)] md:flex-none">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search ?? ""}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 rounded-lg pl-10 pr-3 shadow-sm placeholder:text-muted-foreground/80"
            />
          </div>
        ) : null}
        {filters ? (
          <div className="flex min-w-0 flex-wrap items-center gap-2.5 [&>label]:inline-flex [&>label]:min-h-10 [&>label]:shrink-0 [&>label]:items-center [&>label]:gap-2 [&>label]:whitespace-nowrap [&>label>span]:shrink-0 [&>label>span]:whitespace-nowrap">
            {filters}
          </div>
        ) : null}
        {onReset ? (
          <Button type="button" variant="ghost" size="sm" onClick={onReset} className="h-9 shrink-0 gap-1.5 rounded-lg px-2.5 text-muted-foreground hover:text-foreground">
            <X aria-hidden="true" className="size-4" />
            Reset
          </Button>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

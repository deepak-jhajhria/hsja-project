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
    <div className="hsja-table-toolbar grid min-w-0 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
      <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        {onSearchChange ? (
          <div className="relative w-full min-w-0 sm:w-[min(100%,26rem)] sm:flex-none">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search ?? ""}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-10 w-full min-w-0 rounded-lg pl-10 pr-3 shadow-sm placeholder:text-muted-foreground/80"
            />
          </div>
        ) : null}
        {filters ? <div className="hsja-table-filters flex min-w-0 flex-wrap items-center gap-2.5">{filters}</div> : null}
        {onReset ? (
          <Button type="button" variant="outline" size="sm" onClick={onReset} className="h-10 w-fit shrink-0 gap-1.5 rounded-lg px-3 text-muted-foreground hover:text-foreground">
            <X aria-hidden="true" className="size-4" />
            Reset
          </Button>
        ) : null}
      </div>
      {actions ? <div className="flex min-w-0 flex-wrap items-center gap-2 xl:justify-end">{actions}</div> : null}
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type VirtualizedDataTableProps<TData extends RowData, TValue = unknown> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  getRowId?: (row: TData, index: number) => string;
  label?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  height?: number;
  rowHeight?: number;
  overscan?: number;
};

export function VirtualizedDataTable<TData extends RowData, TValue = unknown>({
  columns,
  data,
  getRowId,
  label = "Virtualized data table",
  searchPlaceholder = "Search records...",
  emptyMessage = "No matching records found.",
  height = 520,
  rowHeight = 48,
  overscan = 8,
}: VirtualizedDataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  // TanStack Table exposes an imperative table instance; React Compiler cannot safely memoize it.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  const rows = table.getRowModel().rows;
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan,
    initialRect: { width: 1024, height },
  });
  const measuredRows = virtualizer.getVirtualItems();
  // jsdom and not-yet-measured containers can report a zero viewport on first render.
  // Render a small initial window until the real scroll viewport has been measured.
  const virtualRows = measuredRows.length
    ? measuredRows
    : rows.slice(0, Math.min(rows.length, overscan + 1)).map((_, index) => ({
        index,
        start: index * rowHeight,
        end: (index + 1) * rowHeight,
        key: index,
      }));
  const paddingTop = virtualRows.length ? virtualRows[0].start : 0;
  const paddingBottom = virtualRows.length
    ? Math.max(0, virtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end)
    : 0;
  const headerGroups = table.getHeaderGroups();

  return (
    <section className="hsja-virtualized-data-table min-w-0 space-y-3">
      <div className="relative w-full min-w-0 sm:max-w-sm">
        <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label={searchPlaceholder}
          className="pl-8"
          placeholder={searchPlaceholder}
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
        />
      </div>
      <div
        ref={scrollRef}
        role="region"
        aria-label={label}
        aria-rowcount={rows.length + 1}
        tabIndex={0}
        style={{ height, maxHeight: "70vh" }}
        className="w-full min-w-0 overflow-auto overscroll-contain rounded-xl border focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Table className="min-w-[42rem]">
          <TableHeader className="sticky top-0 z-10 bg-background">
            {headerGroups.map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-left font-semibold disabled:cursor-default"
                        disabled={!header.column.getCanSort()}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getIsSorted() === "asc" ? <ChevronUp aria-hidden="true" className="size-3" /> : null}
                        {header.column.getIsSorted() === "desc" ? <ChevronDown aria-hidden="true" className="size-3" /> : null}
                      </button>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={Math.max(columns.length, 1)} className="p-6">
                  <EmptyState title={emptyMessage} />
                </TableCell>
              </TableRow>
            ) : (
              <>
                {paddingTop > 0 ? (
                  <TableRow aria-hidden="true">
                    <TableCell colSpan={columns.length} style={{ height: paddingTop, padding: 0 }} />
                  </TableRow>
                ) : null}
                {virtualRows.map((virtualRow) => {
                  const row = rows[virtualRow.index];
                  return (
                    <TableRow key={row.id} data-index={virtualRow.index}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })}
                {paddingBottom > 0 ? (
                  <TableRow aria-hidden="true">
                    <TableCell colSpan={columns.length} style={{ height: paddingBottom, padding: 0 }} />
                  </TableRow>
                ) : null}
              </>
            )}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Showing {rows.length.toLocaleString()} records · Virtual rendering enabled
      </p>
    </section>
  );
}

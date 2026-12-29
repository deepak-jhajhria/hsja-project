"use client";

import { useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { TableToolbar } from "@/components/shared/table-toolbar";

type DataTableProps<TData extends RowData, TValue = unknown> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  pageSize?: number;
  pageSizeOptions?: number[];
  getRowId?: (row: TData, index: number) => string;
  label?: string;
  filters?: ReactNode;
  onResetFilters?: () => void;
  actions?: ReactNode;
  mobileCard?: (row: TData) => ReactNode;
  mobileCardBreakpoint?: "sm" | "lg";
};

export function DataTable<TData extends RowData, TValue = unknown>({
  columns,
  data,
  searchPlaceholder = "Search records...",
  emptyMessage = "No matching records found.",
  pageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  getRowId,
  label = "Data table",
  filters,
  onResetFilters,
  actions,
  mobileCard,
  mobileCardBreakpoint = "sm",
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const availablePageSizes = Array.from(new Set([...pageSizeOptions, pageSize])).sort((a, b) => a - b);

  // TanStack Table exposes an imperative table instance; React Compiler cannot safely memoize it.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter, pagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: (value) => {
      setGlobalFilter(value);
      setPagination((current) => ({ ...current, pageIndex: 0 }));
    },
    onPaginationChange: setPagination,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const filteredCount = table.getFilteredRowModel().rows.length;
  const pageRows = table.getRowModel().rows;
  const pageCount = Math.max(table.getPageCount(), 1);
  const pageIndex = table.getState().pagination.pageIndex;
  const rangeStart = filteredCount === 0 ? 0 : pageIndex * pagination.pageSize + 1;
  const rangeEnd = Math.min((pageIndex + 1) * pagination.pageSize, filteredCount);
  const hasActiveFilters = Boolean(globalFilter) || Boolean(onResetFilters);
  const resetTable = () => {
    setGlobalFilter("");
    table.resetColumnFilters();
    table.setPageIndex(0);
    onResetFilters?.();
  };

  return (
    <section className="hsja-data-table min-w-0 space-y-4" aria-label={label}>
      <TableToolbar
        search={globalFilter}
        onSearchChange={(value) => {
          setGlobalFilter(value);
          table.setPageIndex(0);
        }}
        searchPlaceholder={searchPlaceholder}
        filters={filters}
        actions={actions}
        onReset={hasActiveFilters ? resetTable : undefined}
      />

      {mobileCard ? (
        <div className={`grid min-w-0 grid-cols-1 gap-3 ${mobileCardBreakpoint === "lg" ? "sm:grid-cols-2 lg:hidden" : "sm:hidden"}`}>
          {pageRows.length ? pageRows.map((row) => (
            <div key={row.id} className="min-w-0 rounded-xl border border-border/70 bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
              {mobileCard(row.original)}
            </div>
          )) : (
            <div className="rounded-xl border border-dashed p-5">
              <EmptyState title={emptyMessage} description="Try changing your search or filters." />
            </div>
          )}
        </div>
      ) : null}

      <div
        role="region"
        aria-label={`Scrollable ${label.toLowerCase()}`}
        tabIndex={0}
        className={`hsja-data-table-frame w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-xl border border-border/80 bg-card shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${mobileCard ? (mobileCardBreakpoint === "lg" ? "hidden lg:block" : "hidden sm:block") : ""}`}
      >
        <Table className="w-full min-w-[46rem]">
          <TableHeader className="[&_tr]:border-b [&_tr]:bg-muted/60">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-muted/60">
                {group.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : "none"}
                    className="h-12 whitespace-nowrap px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    {header.isPlaceholder ? null : (
                      <button
                        className="inline-flex items-center gap-2 text-left font-semibold transition-colors hover:text-foreground disabled:cursor-default"
                        disabled={!header.column.getCanSort()}
                        onClick={header.column.getToggleSortingHandler()}
                        type="button"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getIsSorted() === "asc" ? <ChevronUp aria-hidden="true" className="size-3.5" /> : null}
                        {header.column.getIsSorted() === "desc" ? <ChevronDown aria-hidden="true" className="size-3.5" /> : null}
                      </button>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {pageRows.length ? pageRows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined} className="transition-colors hover:bg-muted/30">
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="px-4 py-3.5 align-middle text-sm">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={Math.max(table.getVisibleLeafColumns().length, 1)} className="p-8">
                  <EmptyState title={emptyMessage} description="Try changing your search or filters." />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <footer className="hsja-table-pagination flex min-w-0 flex-col gap-3 rounded-xl border border-border/70 bg-card px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <span aria-live="polite" className="text-xs text-muted-foreground">
            Showing <strong className="font-semibold tabular-nums text-foreground">{rangeStart}–{rangeEnd}</strong> of <strong className="font-semibold tabular-nums text-foreground">{filteredCount.toLocaleString()}</strong> records
          </span>
          <label className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs font-medium text-muted-foreground">
            <span>Rows per page</span>
            <select
              aria-label="Rows per page"
              className="h-9 min-w-[4.5rem] rounded-lg border border-input bg-background px-2.5 text-sm font-medium text-foreground shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring"
              value={pagination.pageSize}
              onChange={(event) => table.setPageSize(Number(event.target.value))}
            >
              {availablePageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        </div>
        <nav aria-label={`${label} pagination`} className="flex min-w-0 flex-wrap items-center gap-1.5 sm:justify-end">
          <span className="mr-2 whitespace-nowrap text-xs font-medium text-muted-foreground">
            Page <strong className="text-foreground">{Math.min(pageIndex + 1, pageCount)}</strong> of <strong className="text-foreground">{pageCount}</strong>
          </span>
          <Button aria-label="First page" size="icon" variant="outline" className="size-9 rounded-lg" disabled={!table.getCanPreviousPage()} onClick={() => table.setPageIndex(0)}><ChevronsLeft aria-hidden="true" /></Button>
          <Button aria-label="Previous page" size="icon" variant="outline" className="size-9 rounded-lg" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft aria-hidden="true" /></Button>
          <Button aria-label="Next page" size="icon" variant="outline" className="size-9 rounded-lg" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight aria-hidden="true" /></Button>
          <Button aria-label="Last page" size="icon" variant="outline" className="size-9 rounded-lg" disabled={!table.getCanNextPage()} onClick={() => table.setPageIndex(pageCount - 1)}><ChevronsRight aria-hidden="true" /></Button>
        </nav>
      </footer>
    </section>
  );
}

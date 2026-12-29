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
    onGlobalFilterChange: setGlobalFilter,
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
  const resetTable = () => {
    setGlobalFilter("");
    table.resetColumnFilters();
    table.setPageIndex(0);
  };

  return (
    <section className="hsja-data-table min-w-0 space-y-3" aria-label={label}>
      <TableToolbar
        search={globalFilter}
        onSearchChange={setGlobalFilter}
        searchPlaceholder={searchPlaceholder}
        filters={filters}
        actions={actions}
        onReset={globalFilter || onResetFilters ? () => { resetTable(); onResetFilters?.(); } : undefined}
      />

      {mobileCard ? (
        <div className="grid min-w-0 gap-3 sm:hidden">
          {pageRows.length ? pageRows.map((row) => (
            <div key={row.id} className="min-w-0 rounded-xl border bg-card p-4 shadow-sm">
              {mobileCard(row.original)}
            </div>
          )) : (
            <EmptyState title={emptyMessage} description="Try changing your search or filters." />
          )}
        </div>
      ) : null}

      <div
        role="region"
        aria-label={`Scrollable ${label.toLowerCase()}`}
        tabIndex={0}
        className={`hsja-data-table-frame w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-xl border focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring ${mobileCard ? "hidden sm:block" : ""}`}
      >
        <Table className="min-w-[42rem]">
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id} aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : "none"}>
                    {header.isPlaceholder ? null : (
                      <button
                        className="inline-flex items-center gap-1 text-left font-semibold disabled:cursor-default"
                        disabled={!header.column.getCanSort()}
                        onClick={header.column.getToggleSortingHandler()}
                        type="button"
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
            {pageRows.length ? pageRows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={Math.max(table.getVisibleLeafColumns().length, 1)} className="p-6">
                  <EmptyState title={emptyMessage} description="Try changing your search or filters." />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex min-w-0 flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span aria-live="polite">Showing {rangeStart}-{rangeEnd} of {filteredCount.toLocaleString()} records</span>
          <label className="flex items-center gap-2">
            <span>Rows per page</span>
            <select
              aria-label="Rows per page"
              className="h-9 rounded-md border border-input bg-background px-2 text-foreground"
              value={pagination.pageSize}
              onChange={(event) => table.setPageSize(Number(event.target.value))}
            >
              {availablePageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1">Page {Math.min(pageIndex + 1, pageCount)} of {pageCount}</span>
          <Button aria-label="First page" size="icon" variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.setPageIndex(0)}><ChevronsLeft aria-hidden="true" /></Button>
          <Button aria-label="Previous page" size="icon" variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft aria-hidden="true" /></Button>
          <Button aria-label="Next page" size="icon" variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight aria-hidden="true" /></Button>
          <Button aria-label="Last page" size="icon" variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.setPageIndex(pageCount - 1)}><ChevronsRight aria-hidden="true" /></Button>
        </div>
      </div>
    </section>
  );
}

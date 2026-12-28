import { ReactNode, useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface Column<T> {
  key: string;
  header: string | ReactNode;
  render?: (item: T) => ReactNode;
  sortable?: boolean;
  minWidth?: string;
  sortKey?: string;
}

export interface AddRowConfig {
  render: () => ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  onRowClick?: (item: T) => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  pageSize?: number;
  hideSearch?: boolean;
  addRow?: AddRowConfig;
  disablePagination?: boolean;
  onExpandAll?: () => void;
  onCollapseAll?: () => void;
  infiniteScroll?: boolean;
  initialVisibleRows?: number;
  rowsPerScroll?: number;
}

export function DataTable<T extends { id: string | number }>({
  data,
  columns,
  searchPlaceholder,
  onRowClick,
  searchValue = "",
  onSearchChange,
  pageSize = 10,
  hideSearch = false,
  addRow,
  disablePagination = false,
  onExpandAll,
  onCollapseAll,
  infiniteScroll = false,
  initialVisibleRows = 15,
  rowsPerScroll = 15,
}: DataTableProps<T>) {
  const { t } = useTranslation();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [visibleRowCount, setVisibleRowCount] = useState(initialVisibleRows);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Reset visible count when data or filter changes
  useEffect(() => {
    if (infiniteScroll) {
      setVisibleRowCount(initialVisibleRows);
    }
  }, [data, infiniteScroll, initialVisibleRows]);

  // Convert our Column interface to TanStack Table ColumnDef
  const tableColumns: ColumnDef<T>[] = columns.map((col) => ({
    accessorKey: col.key,
    id: col.key,
    header: typeof col.header === "string" ? col.header : () => col.header,
    cell: ({ row }) => {
      const value = col.render
        ? col.render(row.original)
        : (row.original[col.key as keyof T] as ReactNode);
      return <div className="min-w-0 flex-1 break-words">{value}</div>;
    },
    enableSorting: col.sortable !== false,
    minSize: col.minWidth ? parseInt(col.minWidth) : undefined,
  }));

  const bypassPagination = disablePagination || infiniteScroll;

  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
      globalFilter: searchValue,
      ...(bypassPagination
        ? {
            pagination: {
              pageIndex: 0,
              pageSize: data.length || 1,
            },
          }
        : {}),
    },
    onGlobalFilterChange: onSearchChange,
    initialState: {
      pagination: {
        pageSize: bypassPagination ? data.length || 1 : pageSize,
      },
    },
  });

  // All rows after sort/filter (TanStack handles sort+filter; we handle slicing)
  const allRows = table.getRowModel().rows;
  const visibleRows = infiniteScroll
    ? allRows.slice(0, visibleRowCount)
    : allRows;

  // Load more rows when the bottom sentinel enters the viewport
  useEffect(() => {
    if (!infiniteScroll || !loadMoreRef.current) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleRowCount((current) =>
            Math.min(current + rowsPerScroll, allRows.length)
          );
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(loadMoreRef.current);

    return () => {
      observer.disconnect();
    };
  }, [infiniteScroll, allRows.length, rowsPerScroll]);

  const hasTreeControls = onExpandAll && onCollapseAll;

  return (
    <div className="space-y-4 animate-in fade-in-0 duration-300">
      <div className="flex items-center gap-3">
        {hasTreeControls && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onExpandAll}>
              {t("common.expandAll") || "Expand All"}
            </Button>
            <Button variant="outline" size="sm" onClick={onCollapseAll}>
              {t("common.collapseAll") || "Collapse All"}
            </Button>
          </div>
        )}
        {!hideSearch && onSearchChange && (
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder || t("common.search")}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        )}
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        <div className="max-h-[calc(100vh-300px)] overflow-auto relative scrollbar">
          <Table className="border-separate border-spacing-0" containerClassName="overflow-visible">
            <TableHeader className="sticky top-0 z-30 bg-background shadow-[inset_0_-1px_0_hsl(var(--border))]">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="hover:bg-transparent"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className={`!sticky !top-0 z-40 bg-background text-center shadow-[inset_0_-1px_0_hsl(var(--border))] ${header.column.getCanSort()
                        ? "cursor-pointer select-none"
                        : ""
                        }`}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}

                        {header.column.getCanSort() && (
                          <span className="text-muted-foreground">
                            {{
                              asc: "↑",
                              desc: "↓",
                            }[header.column.getIsSorted() as string] ?? "↕"}
                          </span>
                        )}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {addRow && (
                <TableRow className="bg-muted/20 hover:bg-muted/30">
                  <TableCell
                    colSpan={columns.length}
                    className="p-0"
                  >
                    {addRow.render()}
                  </TableCell>
                </TableRow>
              )}
{visibleRows?.length ? (
                visibleRows.map((row) => (
                  <TableRow
                    key={row.id}
                    onClick={() => onRowClick?.(row.original)}
                    className={onRowClick ? "cursor-pointer" : ""}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className="align-top"
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    {t("common.noData")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Infinite scroll sentinel and status */}
      {infiniteScroll && (
        <div
          ref={loadMoreRef}
          className="flex min-h-12 items-center justify-center py-3"
        >
          <span className="text-sm text-muted-foreground">
            {visibleRowCount < allRows.length
              ? `Showing ${visibleRowCount} of ${allRows.length}`
              : allRows.length > 0
                ? `Showing all ${allRows.length}`
                : null}
          </span>
        </div>
      )}

      {/* Pagination Controls */}
      {!disablePagination && !infiniteScroll && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              {t("common.rowsPerPage") || "Rows per page"}
            </p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value));
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue
                  placeholder={table.getState().pagination.pageSize}
                />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              {t("common.page") || "Page"}{" "}
              {table.getState().pagination.pageIndex + 1}{" "}
              {t("common.of") || "of"} {table.getPageCount()}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
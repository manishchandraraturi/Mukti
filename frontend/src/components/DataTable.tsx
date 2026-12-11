import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { JSX, ReactNode } from "react";

import { ErrorState } from "./ErrorState";
import { Skeleton } from "./Skeleton";

export type SortDirection = "asc" | "desc";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  mono?: boolean;
  sortable?: boolean;
  render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  sortKey?: string;
  sortDirection?: SortDirection;
  onSort?: (key: string) => void;
  loading?: boolean;
  error?: { message: string; requestId?: string; onRetry?: () => void } | null;
  emptySlot?: ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  sortKey,
  sortDirection = "asc",
  onSort,
  loading = false,
  error = null,
  emptySlot,
}: DataTableProps<T>): JSX.Element {
  if (error) {
    return <ErrorState message={error.message} requestId={error.requestId} onRetry={error.onRetry} />;
  }

  if (loading) {
    return (
      <div className="overflow-hidden rounded-md border border-border bg-surface shadow-1">
        <div className="border-b border-border px-4 py-3">
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="divide-y divide-border">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex h-[52px] items-center gap-4 px-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="ml-auto h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (rows.length === 0 && emptySlot) {
    return <>{emptySlot}</>;
  }

  return (
    <div className="overflow-x-auto rounded-md border border-border bg-surface shadow-1">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 z-10 border-b border-border bg-surface">
          <tr>
            {columns.map((col) => {
              const isSorted = sortKey === col.key;
              const ariaSort: "ascending" | "descending" | "none" | undefined = col.sortable
                ? isSorted
                  ? sortDirection === "asc"
                    ? "ascending"
                    : "descending"
                  : "none"
                : undefined;

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={[
                    "px-4 py-3 text-xs font-semibold uppercase tracking-[0.06em] text-ink-500",
                    col.align === "right" ? "text-right" : "text-left",
                  ].join(" ")}
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-ink-900"
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortDirection === "asc" ? (
                          <ArrowUp size={16} strokeWidth={1.5} aria-hidden="true" />
                        ) : (
                          <ArrowDown size={16} strokeWidth={1.5} aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown size={16} strokeWidth={1.5} aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => {
            const clickable = typeof onRowClick === "function";
            return (
              <tr
                key={rowKey(row)}
                tabIndex={clickable ? 0 : undefined}
                role={clickable ? "button" : undefined}
                onClick={clickable ? () => onRowClick(row) : undefined}
                onKeyDown={
                  clickable
                    ? (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                className={[
                  "h-[52px] transition-colors duration-[var(--dur-fast)] ease-ledger",
                  clickable ? "cursor-pointer hover:bg-surface-sunk focus-visible:bg-surface-sunk" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={[
                      "px-4 py-2 text-sm text-ink-900",
                      col.align === "right" ? "text-right" : "text-left",
                      col.mono ? "font-mono font-medium tabular-nums" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

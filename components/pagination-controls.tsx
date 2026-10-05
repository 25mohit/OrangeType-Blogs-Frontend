"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

type PaginationControlsProps = {
  currentPage: number;
  totalPages: number;
  pageSize?: number;
  totalItems?: number;
  pageSizeOptions?: number[];
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
};

function visiblePages(currentPage: number, totalPages: number): Array<number | "ellipsis-left" | "ellipsis-right"> {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index + 1);

  const pages: Array<number | "ellipsis-left" | "ellipsis-right"> = [1];
  if (currentPage > 3) pages.push("ellipsis-left");

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let page = start; page <= end; page += 1) pages.push(page);

  if (currentPage < totalPages - 2) pages.push("ellipsis-right");
  pages.push(totalPages);
  return pages;
}

export function PaginationControls({
  currentPage,
  totalPages,
  pageSize,
  totalItems,
  pageSizeOptions = [6, 9, 12, 24],
  disabled = false,
  onPageChange,
  onPageSizeChange,
  className = "",
}: PaginationControlsProps) {
  const uniquePageSizeOptions = Array.from(new Set(pageSize ? [...pageSizeOptions, pageSize] : pageSizeOptions)).sort((a, b) => a - b);
  const showPageSizeSelector = Boolean(onPageSizeChange && pageSize && (!totalItems || totalItems > Math.min(...uniquePageSizeOptions)));

  if (totalPages <= 1 && !showPageSizeSelector) return null;

  return (
    <nav aria-label="Pagination" className={`flex flex-col items-center gap-4 ${className}`}>
      {showPageSizeSelector && (
        <div className="flex w-full justify-center sm:justify-end">
          <label className="relative inline-flex h-10 items-center gap-2 rounded-lg bg-stone-100 pl-3 pr-9 text-sm font-semibold text-stone-700">
            <span className="text-stone-500">Records per page</span>
            <select
              value={pageSize}
              onChange={(event) => onPageSizeChange?.(Number(event.target.value))}
              disabled={disabled}
              className="h-full cursor-pointer appearance-none bg-transparent text-sm font-bold text-stone-900 outline-none disabled:cursor-not-allowed"
              aria-label="Records per page"
            >
              {uniquePageSizeOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 h-4 w-4 text-stone-500" />
          </label>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1 || disabled}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-stone-100 px-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-200 hover:text-stone-950 disabled:pointer-events-none disabled:opacity-35"
            aria-label="Previous page"
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {visiblePages(currentPage, totalPages).map((page) => {
            if (typeof page !== "number") {
              return <span key={page} className="flex h-10 min-w-7 items-center justify-center text-sm text-stone-400">...</span>;
            }

            const isCurrent = page === currentPage;
            return (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                disabled={disabled}
                aria-current={isCurrent ? "page" : undefined}
                aria-label={`Page ${page}`}
                className={`h-10 min-w-10 rounded-lg px-3 text-sm font-bold transition-colors disabled:pointer-events-none disabled:opacity-50 ${isCurrent ? "bg-orange-600 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200 hover:text-stone-950"}`}
              >
                {page}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages || disabled}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-stone-100 px-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-200 hover:text-stone-950 disabled:pointer-events-none disabled:opacity-35"
            aria-label="Next page"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      )}
    </nav>
  );
}

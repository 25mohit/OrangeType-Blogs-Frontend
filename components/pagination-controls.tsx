"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

type PaginationControlsProps = {
  currentPage: number;
  totalPages: number;
  pageSize?: number;
  totalItems?: number;
  pageSizeOptions?: number[];
  disabled?: boolean;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  basePath?: string;
  queryParams?: Record<string, string | number | boolean | null | undefined>;
  ariaLabel?: string;
  className?: string;
};

type PaginationActionProps = {
  children: ReactNode;
  className: string;
  ariaLabel: string;
  href?: string;
  disabled?: boolean;
  current?: boolean;
  onClick?: () => void;
};

function PaginationAction({ children, className, ariaLabel, href, disabled = false, current = false, onClick }: PaginationActionProps) {
  if (current) {
    return <span aria-current="page" aria-label={ariaLabel} className={className}>{children}</span>;
  }

  if (disabled) {
    return <span aria-disabled="true" aria-label={ariaLabel} className={`${className} pointer-events-none opacity-35`}>{children}</span>;
  }

  if (href) {
    return <Link href={href} aria-label={ariaLabel} className={className}>{children}</Link>;
  }

  return <button type="button" onClick={onClick} aria-label={ariaLabel} className={className}>{children}</button>;
}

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
  basePath,
  queryParams = {},
  ariaLabel = "Pagination",
  className = "",
}: PaginationControlsProps) {
  const uniquePageSizeOptions = Array.from(new Set(pageSize ? [...pageSizeOptions, pageSize] : pageSizeOptions)).sort((a, b) => a - b);
  const showPageSizeSelector = Boolean(
    onPageSizeChange
    && pageSize
    && (totalItems === undefined || totalItems > Math.min(...uniquePageSizeOptions))
  );

  function pageHref(page: number) {
    if (!basePath) return undefined;
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
    });
    if (page > 1) params.set("page", String(page));
    else params.delete("page");
    const queryString = params.toString();
    return `${basePath}${queryString ? `?${queryString}` : ""}`;
  }

  if (totalPages <= 1 && !showPageSizeSelector) return null;

  return (
    <nav aria-label={ariaLabel} className={`flex flex-col items-center gap-3 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-4 ${className}`}>
      {totalPages > 1 && (
        <div className="order-2 flex flex-wrap items-center justify-center gap-2 sm:order-none sm:col-start-3 sm:row-start-1 sm:justify-self-end">
          <PaginationAction
            href={pageHref(Math.max(1, currentPage - 1))}
            onClick={() => onPageChange?.(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1 || disabled}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-stone-100 px-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-200 hover:text-stone-950 disabled:pointer-events-none disabled:opacity-35"
            ariaLabel="Previous page"
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </PaginationAction>

          {visiblePages(currentPage, totalPages).map((page) => {
            if (typeof page !== "number") {
              return <span key={page} className="flex h-10 min-w-7 items-center justify-center text-sm text-stone-400">...</span>;
            }

            const isCurrent = page === currentPage;
            return (
              <PaginationAction
                key={page}
                href={pageHref(page)}
                onClick={() => onPageChange?.(page)}
                disabled={disabled}
                current={isCurrent}
                ariaLabel={isCurrent ? `Page ${page}, current page` : `Go to page ${page}`}
                className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-bold leading-none transition-colors disabled:pointer-events-none disabled:opacity-50 ${isCurrent ? "bg-orange-600 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200 hover:text-stone-950"}`}
              >
                {page}
              </PaginationAction>
            );
          })}

          <PaginationAction
            href={pageHref(Math.min(totalPages, currentPage + 1))}
            onClick={() => onPageChange?.(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages || disabled}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-stone-100 px-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-200 hover:text-stone-950 disabled:pointer-events-none disabled:opacity-35"
            ariaLabel="Next page"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </PaginationAction>
        </div>
      )}

      {showPageSizeSelector && (
        <label className="order-1 relative inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-stone-100 pl-3 pr-9 text-sm font-semibold text-stone-700 sm:order-none sm:col-start-1 sm:row-start-1 sm:justify-self-start">
          <span className="text-stone-500">Per page</span>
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
      )}
    </nav>
  );
}

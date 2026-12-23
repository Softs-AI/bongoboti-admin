import { ReactNode } from "react";
import CustomPagination from "../PaginationComponent/CustomPagination";

const TH =
  "sticky top-0 z-10 border-b border-line bg-gray-50 px-3 py-2 text-xs font-medium whitespace-nowrap text-gray-500";
const TD =
  "border-b border-line px-3 py-2.5 align-middle text-sm text-gray-700 [tr:last-child>&]:border-b-0";

/** Cell classes for every admin table: text left, figures right. */
export const adminTh = `${TH} text-left`;
export const adminTd = `${TD} text-left`;
export const adminThLeft = `${adminTh}`;
export const adminTdLeft = `${adminTd}`;
export const adminThRight = `${TH} text-right`;
export const adminTdRight = `${TD} text-right tabular-nums`;

// Separate borders keep the hairline under the sticky header while scrolling.
export const adminTableClass = "w-full border-separate border-spacing-0";

/** Shrinks to its rows and scrolls once the page runs out of height. */
export const adminTableWrapClass =
  "min-h-0 overflow-auto rounded-lg border border-line bg-surface";

/** Fills the layout's content area so the table scrolls, not the page. */
export const adminListPageClass = "flex h-full min-h-0 flex-col";

export const adminListFooterClass =
  "flex shrink-0 flex-wrap items-center justify-between gap-3 pt-3";

/** `index` is accepted for older callers; rows no longer alternate. */
export const adminRowClass: (index?: number) => string = () =>
  "transition-colors hover:bg-gray-50";

export function AdminTable({
  children,
  minWidth,
  className = "",
}: {
  children: ReactNode;
  minWidth?: string;
  className?: string;
}) {
  return (
    <table
      className={`${adminTableClass} ${minWidth ?? ""} ${className}`.trim()}
    >
      {children}
    </table>
  );
}

export function AdminTableWrap({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`${adminTableWrapClass} ${className}`.trim()}>{children}</div>
  );
}

export function AdminListFooter({
  totalCount,
  page,
  pageSize,
  totalPages,
  onPageChange,
  emptyLabel = "No rows",
}: {
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  emptyLabel?: string;
}) {
  const rangeStart = totalCount ? (page - 1) * pageSize + 1 : 0;
  const rangeEnd = Math.min(page * pageSize, totalCount);

  return (
    <div className={adminListFooterClass}>
      <span className="text-xs text-gray-500 tabular-nums">
        {totalCount
          ? `${rangeStart} to ${rangeEnd} of ${totalCount.toLocaleString()}`
          : emptyLabel}
      </span>
      <CustomPagination
        className=""
        currentPage={page}
        totalPages={Math.max(1, totalPages)}
        handlePageChange={onPageChange}
      />
    </div>
  );
}

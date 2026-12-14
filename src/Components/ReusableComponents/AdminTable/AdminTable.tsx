import { ReactNode } from "react";
import CustomPagination from "../PaginationComponent/CustomPagination";

/** Shared cell chrome — All Customers table is the source of truth. */
export const adminTh =
  "sticky top-0 z-10 border border-slate-200 bg-slate-100 px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-600";

export const adminTd =
  "border border-slate-200 px-2 py-2 text-center text-xs text-slate-700 align-middle";

export const adminThLeft =
  "sticky top-0 z-10 border border-slate-200 bg-slate-100 px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-600";

export const adminTdLeft =
  "border border-slate-200 px-2 py-2 text-left text-xs text-slate-700 align-middle";

export const adminTableClass = "w-full border-collapse";

export const adminTableWrapClass =
  "min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200 bg-white";

export const adminListPageClass =
  "flex h-[calc(100vh-68px-var(--admin-banner-h,0px))] min-h-0 flex-col overflow-hidden";

export const adminListFooterClass =
  "mt-2 flex shrink-0 items-center justify-between gap-3 bg-white px-1 py-2";

export function adminRowClass(index: number) {
  return `transition-colors hover:bg-sky-50/70 ${
    index % 2 === 0 ? "bg-slate-50" : "bg-white"
  }`;
}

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
      {totalCount ? (
        <span className="text-xs text-slate-500">
          Showing {rangeStart}-{rangeEnd} out of {totalCount}
        </span>
      ) : (
        <span className="text-xs text-slate-400">{emptyLabel}</span>
      )}
      <CustomPagination
        currentPage={page}
        totalPages={Math.max(1, totalPages)}
        handlePageChange={onPageChange}
      />
    </div>
  );
}

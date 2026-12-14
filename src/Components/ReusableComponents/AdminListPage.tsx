import { ReactNode } from "react";
import { FiEdit, FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";

/** Page header shared by the catalogue list screens. */
export const AdminListHeader = ({
  title,
  icon,
  count,
  countLabel,
  matchCount,
  search,
  onSearchChange,
  searchPlaceholder = "Search",
  actionLabel,
  onAction,
  extra,
}: {
  title: string;
  icon?: ReactNode;
  count: number;
  /** Plural noun, e.g. "product types". */
  countLabel: string;
  matchCount?: number;
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  actionLabel?: string;
  onAction?: () => void;
  extra?: ReactNode;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
    <div className="flex items-center gap-3">
      {icon ? (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#8a1538]/10 text-lg text-[#8a1538]">
          {icon}
        </span>
      ) : null}
      <div>
        <h1 className="text-base font-bold text-gray-900 md:text-lg">
          {title}
        </h1>
        <p className="mt-0.5 text-[11px] text-gray-500">
          {count} {countLabel}
          {search?.trim() ? ` · ${matchCount ?? 0} matching` : ""}
        </p>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-2">
      {extra}
      {onSearchChange ? (
        <div className="relative">
          <FiSearch className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search ?? ""}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pr-3 pl-9 text-xs text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 hover:border-gray-300 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20 sm:w-56"
          />
        </div>
      ) : null}
      {actionLabel && onAction ? (
        <button
          onClick={onAction}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
        >
          <FiPlus /> {actionLabel}
        </button>
      ) : null}
    </div>
  </div>
);

export interface AdminColumn<T> {
  key: string;
  label: string;
  /** Tailwind width class, e.g. "w-20". Omit to let the column flex. */
  width?: string;
  align?: "left" | "center" | "right";
  render: (row: T, index: number) => ReactNode;
}

/** Card-wrapped table with the shared header, zebra rows and hover states. */
export const AdminDataTable = <T,>({
  columns,
  rows,
  rowKey,
  minWidth = "min-w-[720px]",
  maxHeight = "max-h-[72vh]",
}: {
  columns: AdminColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string | number;
  minWidth?: string;
  maxHeight?: string;
}) => (
  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
    <div className={`${maxHeight} overflow-auto`}>
      <table className={`w-full ${minWidth} border-collapse`}>
        <thead className="sticky top-0 z-10 bg-[#f2e5e8]/95 backdrop-blur">
          <tr className="border-b border-[#8a1538]/20">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-3 py-2.5 text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase ${
                  column.width ?? ""
                } ${
                  column.align === "center"
                    ? "text-center"
                    : column.align === "right"
                      ? "text-right"
                      : "text-left"
                }`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((row, index) => (
            <tr
              key={rowKey(row, index)}
              className={`transition-colors hover:bg-[#8a1538]/[0.06] ${
                index % 2 === 0 ? "bg-white" : "bg-[#f9f3f4]"
              }`}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`px-3 py-2 text-xs ${
                    column.align === "center"
                      ? "text-center"
                      : column.align === "right"
                        ? "text-right"
                        : "text-left"
                  }`}
                >
                  {column.render(row, index)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const AdminListEmptyState = ({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon?: ReactNode;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) => (
  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
    <span className="flex size-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
      {icon}
    </span>
    <p className="text-sm font-semibold text-gray-700">{title}</p>
    <p className="max-w-xs text-xs text-gray-500">{message}</p>
    {actionLabel && onAction ? (
      <button
        onClick={onAction}
        className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
      >
        {actionLabel}
      </button>
    ) : null}
  </div>
);

/** Edit + delete pair used in the last column of these tables. */
export const RowActions = ({
  onEdit,
  onDelete,
  editTitle = "Edit",
  deleteTitle = "Delete",
  extra,
}: {
  onEdit?: () => void;
  onDelete?: () => void;
  editTitle?: string;
  deleteTitle?: string;
  extra?: ReactNode;
}) => (
  <div className="flex items-center justify-center gap-1">
    {extra}
    {onEdit ? (
      <button
        type="button"
        title={editTitle}
        onClick={onEdit}
        className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
      >
        <FiEdit className="size-3.5" />
      </button>
    ) : null}
    {onDelete ? (
      <button
        type="button"
        title={deleteTitle}
        onClick={onDelete}
        className="flex size-7 cursor-pointer items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
      >
        <FiTrash2 className="size-3.5" />
      </button>
    ) : null}
  </div>
);

/* --------------------------- shared cell renderers -------------------------- */

export const IndexCell = (index: number) => (
  <span className="text-xs font-medium text-gray-400">{index + 1}</span>
);

export const IdCell = (value: ReactNode) => (
  <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-gray-600">
    {value}
  </span>
);

export const NameCell = (value: ReactNode) => (
  <span className="text-xs font-semibold text-gray-800">{value}</span>
);

export const SlugCell = (value: ReactNode) => (
  <span className="font-mono text-[11px] text-gray-500">{value}</span>
);

export const CountCell = (value: ReactNode) => (
  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-600">
    {value}
  </span>
);

export const TagCell = (value?: string) =>
  value ? (
    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200 ring-inset">
      {value}
    </span>
  ) : (
    <span className="text-[11px] text-gray-300">—</span>
  );

export const DateCell = (value?: string) => {
  if (!value) return <span className="text-[11px] text-gray-300">—</span>;
  const date = new Date(value);
  if (Number.isNaN(date.getTime()))
    return <span className="text-[11px] text-gray-300">—</span>;
  return (
    <div className="leading-tight">
      <p className="text-[11px] font-medium text-gray-700">
        {new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(date)}
      </p>
      <p className="text-[10px] text-gray-400">
        {new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(date)}
      </p>
    </div>
  );
};

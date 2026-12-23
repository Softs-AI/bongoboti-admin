import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
} from "@/Components/ui";
import { ReactNode } from "react";
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";
import {
  AdminTable,
  AdminTableWrap,
  adminRowClass,
  adminTd,
  adminTh,
} from "./AdminTable/AdminTable";
import { getFieldClass } from "./formFieldStyles";
import ProductsListSkeleton from "./Loaders/ProductListSkeleton";

/** Title, count, search and main action of a catalogue list screen. */
export const AdminListHeader = ({
  title,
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
  /** Kept for existing callers; page titles carry no icon. */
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
  <PageHeader
    title={title}
    count={
      search?.trim()
        ? `${matchCount ?? 0} of ${count} ${countLabel}`
        : `${count} ${countLabel}`
    }
    actions={
      <>
        {extra}
        {onSearchChange ? (
          <div className="relative w-full sm:w-60">
            <FiSearch
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              aria-label={searchPlaceholder}
              value={search ?? ""}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              className={getFieldClass(false, "pr-3 pl-9")}
            />
          </div>
        ) : null}
        {actionLabel && onAction ? (
          <Button variant="primary" icon={<FiPlus />} onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </>
    }
  />
);

export interface AdminColumn<T> {
  key: string;
  label: string;
  /** Tailwind width class, e.g. "w-20". Omit to let the column flex. */
  width?: string;
  align?: "left" | "center" | "right";
  render: (row: T, index: number) => ReactNode;
}

const ALIGN = {
  left: "",
  center: "!text-center",
  right: "!text-right tabular-nums",
};

/** Column-driven table. Inside `adminListPageClass` it scrolls by itself. */
export const AdminDataTable = <T,>({
  columns,
  rows,
  rowKey,
  minWidth = "min-w-[720px]",
  maxHeight = "",
  isLoading,
  isError,
  onRetry,
  empty,
}: {
  columns: AdminColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string | number;
  minWidth?: string;
  maxHeight?: string;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  /** Shown instead of the table when there are no rows. */
  empty?: ReactNode;
}) => {
  if (isLoading) return <ProductsListSkeleton />;
  if (isError)
    return (
      <div className="rounded-lg border border-line bg-surface">
        <ErrorState onRetry={onRetry} />
      </div>
    );
  if (!rows.length && empty) return <>{empty}</>;

  return (
    <AdminTableWrap className={maxHeight}>
      <AdminTable minWidth={minWidth}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`${adminTh} ${column.width ?? ""} ${
                  ALIGN[column.align ?? "left"]
                }`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey(row, index)} className={adminRowClass(index)}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`${adminTd} ${ALIGN[column.align ?? "left"]}`}
                >
                  {column.render(row, index)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </AdminTable>
    </AdminTableWrap>
  );
};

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
  <div className="rounded-lg border border-line bg-surface">
    <EmptyState
      icon={icon}
      title={title}
      message={message}
      action={
        actionLabel && onAction ? (
          <Button onClick={onAction}>{actionLabel}</Button>
        ) : undefined
      }
    />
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
  <div className="flex items-center justify-end gap-0.5">
    {extra}
    {onEdit ? (
      <IconButton label={editTitle} onClick={onEdit}>
        <FiEdit2 className="size-3.5" />
      </IconButton>
    ) : null}
    {onDelete ? (
      <IconButton label={deleteTitle} tone="danger" onClick={onDelete}>
        <FiTrash2 className="size-3.5" />
      </IconButton>
    ) : null}
  </div>
);

/* --------------------------- shared cell renderers -------------------------- */

const Blank = () => <span className="text-gray-400">—</span>;

export const IndexCell = (index: number) => (
  <span className="text-xs text-gray-500 tabular-nums">{index + 1}</span>
);

export const IdCell = (value: ReactNode) => (
  <span className="text-xs text-gray-500 tabular-nums">{value}</span>
);

export const NameCell = (value: ReactNode) => (
  <span className="font-medium text-gray-900">{value}</span>
);

/** Name with its URL slug on a quiet second line. */
export const NameSlugCell = (name: ReactNode, slug?: ReactNode) => (
  <span className="block min-w-0">
    <span className="block font-medium text-gray-900">{name}</span>
    {slug ? (
      <span className="block text-xs break-all text-gray-500">/{slug}</span>
    ) : null}
  </span>
);

export const SlugCell = (value: ReactNode) => (
  <span className="text-xs break-all text-gray-500">{value}</span>
);

export const CountCell = (value: ReactNode) => (
  <span className="tabular-nums">{value}</span>
);

export const TagCell = (value?: string) =>
  value ? <Badge>{value}</Badge> : <Blank />;

export const DateCell = (value?: string) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return <Blank />;
  return (
    <span className="whitespace-nowrap">
      <span className="block text-gray-700">
        {new Intl.DateTimeFormat("en-US", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(date)}
      </span>
      <span className="block text-xs text-gray-500">
        {new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(date)}
      </span>
    </span>
  );
};

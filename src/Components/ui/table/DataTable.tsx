import {
  Fragment,
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useMemo,
  useState,
} from "react";
import { FiArrowDown, FiArrowUp, FiChevronRight } from "react-icons/fi";
import { IconButton } from "../Button";
import { Checkbox } from "../forms/Choice";
import { EmptyState, ErrorState, Skeleton } from "../States";
import { EmptyCell } from "./Cells";
import { Pagination, PaginationProps } from "./Pagination";
import { TableAlign, TableDensity } from "./styles";
import {
  Table,
  TableFrame,
  TableScroll,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from "./Table";

export interface SortState {
  key: string;
  direction: "asc" | "desc";
}

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  align?: TableAlign;
  sortable?: boolean;
  /** Sorts the loaded rows here, for lists that don't sort on the server. */
  sortValue?: (row: T) => string | number;
  /** `left` holds from tablet up; `right` always. One column per side. */
  sticky?: "left" | "right";
  width?: number | string;
  /** Extra classes for the body cells. */
  className?: string;
  /** Cell in the total row under the table. */
  footer?: ReactNode;
}

export interface DataTableProps<T> {
  /** Accessible name, e.g. "Brands". */
  label: string;
  rows: T[];
  rowKey: (row: T, index: number) => string | number;
  columns: Column<T>[];
  loading?: boolean;
  /** Dims the current rows while the next ones load. */
  fetching?: boolean;
  /** Message; replaces the rows. */
  error?: string;
  onRetry?: () => void;
  empty?: ReactNode;
  pagination?: PaginationProps;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  selection?: { selected: string[]; onChange: (selected: string[]) => void };
  /** Shown over the header while rows are selected. */
  bulkActions?: ReactNode | ((selected: string[]) => ReactNode);
  onRowClick?: (row: T) => void;
  /** Detail under a row. Return null for a row that has none. */
  expandedRow?: (row: T) => ReactNode;
  /** Controls which rows are open; otherwise the table keeps track. */
  expanded?: string[];
  onExpandedChange?: (keys: string[]) => void;
  rowClassName?: (row: T) => string;
  minWidth?: number;
  density?: TableDensity;
  fill?: boolean;
  /** Row above the header, inside the frame. */
  toolbar?: ReactNode;
  /** Drops border and radius, for a table inside a Panel. */
  bare?: boolean;
  className?: string;
}

const CONTROL_WIDTH = 44;
const INTERACTIVE =
  "a,button,input,select,textarea,label,[role=menu],[role=menuitem],[role=dialog]";
const SKELETON_WIDTHS = ["w-3/5", "w-2/5", "w-1/2", "w-3/4"];

const Box = ({
  label,
  checked,
  indeterminate = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
}) => (
  // The label widens the target to the whole cell.
  <label className="-m-2 inline-flex cursor-pointer p-2 align-middle">
    <Checkbox
      aria-label={label}
      checked={checked}
      indeterminate={indeterminate}
      onChange={onChange}
    />
  </label>
);

const compare = (a: string | number, b: string | number) =>
  typeof a === "number" && typeof b === "number"
    ? a - b
    : String(a).localeCompare(String(b), undefined, { numeric: true });

/** The one way to draw a list of records. See DESIGN_SYSTEM.md, section 5. */
export const DataTable = <T,>({
  label,
  rows,
  rowKey,
  columns,
  loading = false,
  fetching = false,
  error,
  onRetry,
  empty,
  pagination,
  sort,
  onSortChange,
  selection,
  bulkActions,
  onRowClick,
  expandedRow,
  expanded,
  onExpandedChange,
  rowClassName,
  minWidth,
  density = "regular",
  fill = false,
  toolbar,
  bare = false,
  className = "",
}: DataTableProps<T>) => {
  const [localSort, setLocalSort] = useState<SortState>();
  const [localExpanded, setLocalExpanded] = useState<string[]>([]);
  const activeSort = sort ?? localSort;
  const openKeys = expanded ?? localExpanded;

  const visibleRows = useMemo(() => {
    const sortValue = columns.find(
      (column) => column.key === activeSort?.key,
    )?.sortValue;
    if (!activeSort || !sortValue || onSortChange) return rows;
    const sign = activeSort.direction === "asc" ? 1 : -1;
    return [...rows].sort(
      (a, b) => compare(sortValue(a), sortValue(b)) * sign,
    );
  }, [rows, columns, activeSort, onSortChange]);

  const keys = visibleRows.map((row, index) => String(rowKey(row, index)));
  const selected = new Set(selection?.selected);
  const selectedHere = keys.filter((key) => selected.has(key));
  const showRows = !loading && !error && visibleRows.length > 0;
  const hasControls = !!selection || !!expandedRow;
  const leftOffset =
    (selection ? CONTROL_WIDTH : 0) + (expandedRow ? CONTROL_WIDTH : 0);
  const hasStickyLeft = columns.some((column) => column.sticky === "left");
  const columnCount =
    columns.length + (selection ? 1 : 0) + (expandedRow ? 1 : 0);

  const changeSort = (column: Column<T>) => {
    // Figures are asked for largest first, names from A.
    const first = column.align === "right" ? "desc" : "asc";
    const next: SortState = {
      key: column.key,
      direction:
        activeSort?.key !== column.key
          ? first
          : activeSort.direction === "asc"
            ? "desc"
            : "asc",
    };
    if (onSortChange) onSortChange(next);
    else setLocalSort(next);
  };

  const toggleSelected = (key: string) => {
    if (!selection) return;
    selection.onChange(
      selected.has(key)
        ? selection.selected.filter((entry) => entry !== key)
        : [...selection.selected, key],
    );
  };

  const toggleAll = () => {
    if (!selection) return;
    const here = new Set(keys);
    const elsewhere = selection.selected.filter((key) => !here.has(key));
    selection.onChange(
      selectedHere.length === keys.length ? elsewhere : [...elsewhere, ...keys],
    );
  };

  const toggleExpanded = (key: string) => {
    const next = openKeys.includes(key)
      ? openKeys.filter((entry) => entry !== key)
      : [...openKeys, key];
    if (onExpandedChange) onExpandedChange(next);
    if (!expanded) setLocalExpanded(next);
  };

  const rowEvents = (row: T) =>
    onRowClick
      ? {
          tabIndex: 0,
          onClick: (event: MouseEvent<HTMLTableRowElement>) => {
            const target = event.target as HTMLElement;
            // Menus render in a portal but still bubble through React.
            if (
              !event.currentTarget.contains(target) ||
              target.closest(INTERACTIVE) ||
              window.getSelection()?.toString()
            )
              return;
            onRowClick(row);
          },
          onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => {
            if (event.key === "Enter" && event.target === event.currentTarget)
              onRowClick(row);
          },
        }
      : {};

  const stickyProps = (column: Column<T>) =>
    column.sticky
      ? {
          sticky: column.sticky,
          style:
            column.sticky === "left"
              ? {
                  left: leftOffset,
                  ...(column.width !== undefined
                    ? { width: column.width, minWidth: column.width }
                    : {}),
                }
              : undefined,
        }
      : {};

  const controlSticky = (offset: number) =>
    hasStickyLeft
      ? { sticky: "left" as const, style: { left: offset } }
      : {};
  // Only the last sticky cell on the left casts the edge shadow.
  const noEdge = hasStickyLeft ? "after:!hidden" : "";

  const header = (
    <THead>
      <tr>
        {selection ? (
          <Th
            width={CONTROL_WIDTH}
            className={`!pr-0 ${noEdge}`}
            {...controlSticky(0)}
          >
            <Box
              label="Select all rows on this page"
              checked={showRows && selectedHere.length === keys.length}
              indeterminate={
                selectedHere.length > 0 && selectedHere.length < keys.length
              }
              onChange={toggleAll}
            />
          </Th>
        ) : null}
        {expandedRow ? (
          <Th
            width={CONTROL_WIDTH}
            className={noEdge}
            {...controlSticky(selection ? CONTROL_WIDTH : 0)}
          >
            <span className="sr-only">Details</span>
          </Th>
        ) : null}
        {columns.map((column) => {
          const active = activeSort?.key === column.key;
          return (
            <Th
              key={column.key}
              align={column.align}
              width={column.width}
              aria-sort={
                active
                  ? activeSort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : undefined
              }
              {...stickyProps(column)}
            >
              {column.sortable ? (
                <button
                  type="button"
                  onClick={() => changeSort(column)}
                  className={`group/sort -mx-1.5 inline-flex h-7 items-center gap-1 rounded-sm px-1.5 font-medium transition-colors hover:bg-gray-200/60 hover:text-gray-900 ${
                    active ? "text-gray-900" : ""
                  } ${column.align === "right" ? "flex-row-reverse" : ""}`}
                >
                  {column.header}
                  {active && activeSort.direction === "asc" ? (
                    <FiArrowUp aria-hidden className="size-3" />
                  ) : (
                    <FiArrowDown
                      aria-hidden
                      className={`size-3 ${
                        active
                          ? ""
                          : "opacity-0 transition-opacity group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60"
                      }`}
                    />
                  )}
                </button>
              ) : column.header === "" ? (
                <span className="sr-only">Actions</span>
              ) : (
                column.header
              )}
            </Th>
          );
        })}
      </tr>
    </THead>
  );

  const skeletonRows = Math.min(pagination?.pageSize ?? 8, 10);

  const table = (
    <Table label={label} minWidth={minWidth}>
      {header}
      <TBody>
        {loading
          ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
              <tr key={rowIndex}>
                {hasControls
                  ? [selection, expandedRow].map((control, index) =>
                      control ? (
                        <Td key={index} density={density}>
                          <Skeleton className="size-4" />
                        </Td>
                      ) : null,
                    )
                  : null}
                {columns.map((column, index) => (
                  <Td
                    key={column.key}
                    align={column.align}
                    density={density}
                    className={index === 0 && density === "regular" ? "!h-14" : ""}
                  >
                    {column.header === "" ? null : (
                      <Skeleton
                        className={`h-3 ${
                          column.align === "right"
                            ? "ml-auto w-14"
                            : `max-w-44 ${SKELETON_WIDTHS[(rowIndex + index) % 4]}`
                        }`}
                      />
                    )}
                  </Td>
                ))}
              </tr>
            ))
          : visibleRows.map((row, index) => {
              const key = keys[index];
              const isSelected = selected.has(key);
              const isOpen = openKeys.includes(key);
              const detail = expandedRow?.(row);
              return (
                <Fragment key={key}>
                  <Tr
                    selected={isSelected}
                    aria-selected={selection ? isSelected : undefined}
                    className={`${onRowClick ? "cursor-pointer focus-visible:-outline-offset-2" : ""} ${
                      rowClassName?.(row) ?? ""
                    }`}
                    {...rowEvents(row)}
                  >
                    {selection ? (
                      <Td
                        density={density}
                        className={`!pr-0 ${noEdge}`}
                        {...controlSticky(0)}
                      >
                        <Box
                          label="Select row"
                          checked={isSelected}
                          onChange={() => toggleSelected(key)}
                        />
                      </Td>
                    ) : null}
                    {expandedRow ? (
                      <Td
                        density={density}
                        className={`!pr-0 ${noEdge}`}
                        {...controlSticky(selection ? CONTROL_WIDTH : 0)}
                      >
                        {detail ? (
                          <IconButton
                            label={isOpen ? "Hide details" : "Show details"}
                            aria-expanded={isOpen}
                            onClick={() => toggleExpanded(key)}
                            className="-my-2 -ml-2"
                          >
                            <FiChevronRight
                              className={`size-4 transition-transform duration-150 ${
                                isOpen ? "rotate-90" : ""
                              }`}
                            />
                          </IconButton>
                        ) : null}
                      </Td>
                    ) : null}
                    {columns.map((column) => {
                      const content = column.cell(row, index);
                      return (
                        <Td
                          key={column.key}
                          align={column.align}
                          density={density}
                          className={column.className}
                          {...stickyProps(column)}
                        >
                          {content === undefined ||
                          content === null ||
                          content === "" ? (
                            <EmptyCell />
                          ) : (
                            content
                          )}
                        </Td>
                      );
                    })}
                  </Tr>
                  {detail && isOpen ? (
                    <tr>
                      <td
                        colSpan={columnCount}
                        className="border-b border-line bg-gray-50 px-5 py-4 text-ui"
                      >
                        {detail}
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
      </TBody>
      {showRows && columns.some((column) => column.footer !== undefined) ? (
        <tfoot>
          <tr className="bg-gray-50">
            {leftOffset ? (
              <td
                colSpan={(selection ? 1 : 0) + (expandedRow ? 1 : 0)}
                className="sticky bottom-0 border-t border-line bg-gray-50"
              />
            ) : null}
            {columns.map((column) => (
              <Td
                key={column.key}
                align={column.align}
                className={`!sticky bottom-0 border-t !border-b-0 !bg-gray-50 font-semibold text-gray-900 ${
                  column.sticky ? "!z-[7]" : "z-[6]"
                }`}
                {...stickyProps(column)}
              >
                {column.footer}
              </Td>
            ))}
          </tr>
        </tfoot>
      ) : null}
    </Table>
  );

  const body = (
    <>
      {toolbar ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          {toolbar}
        </div>
      ) : null}
      {error && !loading ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : !loading && !visibleRows.length ? (
        (empty ?? <EmptyState title="Nothing to show" />)
      ) : (
        <div
          className={`relative min-w-0 ${fill ? "flex flex-col sm:min-h-0" : ""}`}
        >
          {selection && selection.selected.length > 0 ? (
            <div
              role="region"
              aria-label="Actions for selected rows"
              className="absolute inset-x-0 top-0 left-11 z-30 flex h-9 items-center gap-1 overflow-x-auto border-b border-line bg-gray-50 pr-3 [scrollbar-width:none]"
            >
              <span
                role="status"
                className="mr-2 text-xs font-medium whitespace-nowrap text-gray-900 tabular-nums"
              >
                {selection.selected.length} selected
              </span>
              {typeof bulkActions === "function"
                ? bulkActions(selection.selected)
                : bulkActions}
              <button
                type="button"
                onClick={() => selection.onChange([])}
                className="ml-auto h-7 shrink-0 rounded-sm px-2 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-200/60 hover:text-gray-900"
              >
                Clear
              </button>
            </div>
          ) : null}
          <TableScroll
            fill={fill}
            className={`transition-opacity ${fetching && !loading ? "opacity-60" : ""}`}
          >
            {table}
          </TableScroll>
        </div>
      )}
      {/* Stays on an empty page past the first, or there is no way back. */}
      {pagination &&
      !error &&
      (loading || visibleRows.length > 0 || pagination.page > 1) ? (
        <Pagination
          {...pagination}
          // An empty answer and no answer yet are different things.
          total={loading ? pagination.total || undefined : pagination.total}
          className="min-h-12 border-t border-line py-2 pr-3 pl-5"
        />
      ) : null}
    </>
  );

  return bare ? (
    <div
      aria-busy={loading || fetching || undefined}
      className={`min-w-0 ${fill ? "flex min-h-0 flex-col" : ""} ${className}`}
    >
      {body}
    </div>
  ) : (
    <TableFrame fill={fill} className={className}>
      {body}
    </TableFrame>
  );
};

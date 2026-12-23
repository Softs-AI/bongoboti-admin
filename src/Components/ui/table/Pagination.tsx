import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { IconButton } from "../Button";

export interface PaginationProps {
  page: number;
  onPageChange: (page: number) => void;
  /** Number of records, for "1 to 20 of 128". */
  total?: number;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  pageSizes?: number[];
  /** Needed only when `total` is unknown. */
  totalPages?: number;
  className?: string;
}

const PAGE_SIZES = [10, 20, 50, 100];

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);

/** First, last and the pages around the current one; gaps list what they skip. */
const pageItems = (page: number, last: number): (number | number[])[] => {
  if (last <= 7) return range(1, last);
  const start = Math.min(Math.max(page - 1, 2), last - 4);
  const from = page <= 4 ? 2 : start;
  const to = page <= 4 ? 5 : page >= last - 3 ? last - 1 : page + 1;
  const items: (number | number[])[] = [1];
  if (from > 2) items.push(range(2, from - 1));
  items.push(...range(from, to));
  if (to < last - 1) items.push(range(to + 1, last - 1));
  items.push(last);
  return items;
};

/** Range, page size and page numbers under a list. */
export const Pagination = ({
  page,
  onPageChange,
  total,
  pageSize,
  onPageSizeChange,
  pageSizes = PAGE_SIZES,
  totalPages,
  className = "",
}: PaginationProps) => {
  const last = Math.max(
    1,
    totalPages ??
      (total !== undefined && pageSize ? Math.ceil(total / pageSize) : 1),
  );
  const sizes =
    pageSize && !pageSizes.includes(pageSize)
      ? [...pageSizes, pageSize].sort((a, b) => a - b)
      : pageSizes;

  return (
    <nav
      aria-label="Pagination"
      className={`flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500 ${className}`}
    >
      {total !== undefined ? (
        <p role="status" className="mr-auto tabular-nums">
          {total && pageSize
            ? `${((page - 1) * pageSize + 1).toLocaleString("en-IN")} to ${Math.min(
                page * pageSize,
                total,
              ).toLocaleString("en-IN")} of ${total.toLocaleString("en-IN")}`
            : total
              ? total.toLocaleString("en-IN")
              : "No records"}
        </p>
      ) : null}

      {pageSize && onPageSizeChange ? (
        <label className="flex items-center gap-2 whitespace-nowrap">
          <span className="max-sm:sr-only">Rows</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="h-8 rounded-md border border-field bg-surface px-2.5 text-ui text-gray-700 tabular-nums shadow-control transition-colors hover:border-gray-400"
          >
            {sizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {last > 1 ? (
        <div className="flex items-center gap-0.5">
          <IconButton
            label="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <FiChevronLeft className="size-4" />
          </IconButton>

          <span className="px-1 tabular-nums sm:hidden">
            {page} of {last}
          </span>
          <ul className="m-0 hidden list-none items-center gap-0.5 p-0 sm:flex">
            {pageItems(page, last).map((item) =>
              Array.isArray(item) ? (
                <li
                  key={`gap-${item[0]}`}
                  className="relative m-0 flex size-8 items-center justify-center rounded-md transition-colors focus-within:outline-2 focus-within:outline-brand-600 hover:bg-gray-100"
                >
                  <span aria-hidden>…</span>
                  {/* The gap is a jump menu, so far pages stay one step away. */}
                  <select
                    aria-label={`Go to page ${item[0]} to ${item[item.length - 1]}`}
                    title="Go to page"
                    value=""
                    onChange={(event) => onPageChange(Number(event.target.value))}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  >
                    <option value="" disabled hidden />
                    {item.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </li>
              ) : (
                <li key={item} className="m-0">
                  <button
                    type="button"
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    onClick={() => item !== page && onPageChange(item)}
                    className={`h-8 min-w-8 rounded-md px-2 text-ui tabular-nums transition-colors ${
                      item === page
                        ? "bg-brand-50 font-semibold text-brand-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    {item}
                  </button>
                </li>
              ),
            )}
          </ul>

          <IconButton
            label="Next page"
            disabled={page >= last}
            onClick={() => onPageChange(page + 1)}
          >
            <FiChevronRight className="size-4" />
          </IconButton>
        </div>
      ) : null}
    </nav>
  );
};

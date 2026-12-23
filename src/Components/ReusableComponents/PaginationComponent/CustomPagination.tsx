import { IconButton } from "@/Components/ui";
import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface PaginationProps {
  currentPage: number;
  currentSize?: number;
  totalPages: number;
  handlePageChange: (page: number) => void;
  handleLimitChange?: (limit: number) => void;
  showSize?: boolean;
  /** Placement of the bar; pass "" when a footer already aligns it. */
  className?: string;
}

const LIMITS = [10, 20, 50, 100];

const selectClass =
  "h-8 cursor-pointer rounded-md border border-gray-300 bg-white px-1.5 text-xs text-gray-900 tabular-nums transition-colors hover:border-gray-400";

const CustomPagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  currentSize,
  handlePageChange,
  handleLimitChange,
  showSize,
  className = "mt-3 w-full justify-end",
}) => {
  const lastPage = Math.max(1, totalPages || 1);

  return (
    <nav
      aria-label="Pagination"
      className={`flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500 ${className}`}
    >
      {showSize && handleLimitChange ? (
        <label className="flex items-center gap-1.5">
          Rows per page
          <select
            value={currentSize}
            onChange={(e) => handleLimitChange(Number(e.target.value))}
            className={selectClass}
          >
            {LIMITS.map((limit) => (
              <option key={limit} value={limit}>
                {limit}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <div className="flex items-center gap-1">
        <label className="mr-1 flex items-center gap-1.5 whitespace-nowrap">
          Page
          <select
            value={currentPage}
            onChange={(e) => handlePageChange(Number(e.target.value))}
            className={selectClass}
          >
            {Array.from({ length: lastPage }, (_, index) => (
              <option key={index} value={index + 1}>
                {index + 1}
              </option>
            ))}
          </select>
          <span className="tabular-nums">of {lastPage}</span>
        </label>
        <IconButton
          label="Previous page"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          <FiChevronLeft className="size-4" />
        </IconButton>
        <IconButton
          label="Next page"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
        >
          <FiChevronRight className="size-4" />
        </IconButton>
      </div>
    </nav>
  );
};

export default CustomPagination;

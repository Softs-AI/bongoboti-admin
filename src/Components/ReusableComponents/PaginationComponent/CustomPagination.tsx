import React from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

interface PaginationProps {
  currentPage: number;
  currentSize?: number;
  totalPages: number;
  handlePageChange: (page: number) => void;
  handleLimitChange?: (limit: number) => void;
  showSize?: boolean;
}

const CustomPagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  currentSize,
  handlePageChange,
  handleLimitChange,
  showSize,
}) => {
  return (
    <div className="mt-3 flex w-full items-center justify-center md:mt-4 md:justify-end">
      <nav className="flex w-full flex-wrap items-center justify-center gap-2 rounded-md md:w-auto md:justify-end">
        {showSize && handleLimitChange ? (
          <>
            <span className="text-xs md:text-sm">Limit :</span>
            <select
              value={currentSize}
              onChange={(e) => handleLimitChange(Number(e.target.value))}
              className="rounded-2xl bg-gray-200 px-2 py-1 text-xs font-normal text-gray-800 hover:bg-gray-400 md:px-3 md:py-2 md:text-sm"
            >
              <option value={10} className="bg-white py-2">
                10
              </option>
              <option value={20} className="bg-white py-2">
                20
              </option>
              <option value={50} className="bg-white py-2">
                50
              </option>
              <option value={100} className="bg-white py-2">
                100
              </option>
            </select>
          </>
        ) : (
          ""
        )}
        <span className="text-xs md:text-sm">Page :</span>
        <select
          value={currentPage}
          onChange={(e) => handlePageChange(Number(e.target.value))}
          className="rounded-2xl bg-gray-200 px-2 py-1 text-xs font-normal text-gray-800 hover:bg-gray-400 md:px-3 md:py-2 md:text-sm"
        >
          {Array.from({ length: totalPages }, (_, index) => (
            <option key={index} value={index + 1} className="bg-white py-2">
              {index + 1}
            </option>
          ))}
        </select>
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`flex items-center gap-1 rounded-2xl px-2 py-1 text-xs md:gap-2 md:rounded-l-2xl md:px-3 md:py-2 ${
            currentPage === 1
              ? "cursor-not-allowed bg-gray-200 text-gray-400"
              : "bg-gray-300 text-gray-800 hover:bg-gray-400"
          }`}
        >
          <FaChevronLeft className="text-[10px] md:text-xs" />
          <span className="text-[11px] md:text-xs">Prev</span>
        </button>
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`flex items-center gap-1 rounded-2xl px-2 py-1 text-xs md:gap-2 md:rounded-r-2xl md:px-3 md:py-2 cursor-pointer hover:bg-amber-600 ${
            currentPage === totalPages
              ? "cursor-not-allowed bg-gray-200 text-gray-400"
              : "bg-primary text-white hover:bg-gray-400"
          }`}
        >
          <span className="text-[11px] md:text-xs">Next</span>
          <FaChevronRight className="text-[10px] md:text-xs" />
        </button>
      </nav>
    </div>
  );
};

export default CustomPagination;

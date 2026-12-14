/** Shared look for the admin form controls (AdminCustomInput / AdminCustomDropdown). */

export const fieldWrapperClass = "mb-4 w-full";

export const fieldLabelClass =
  "mb-1.5 flex items-center gap-1 text-xs font-semibold text-gray-700";

export const fieldErrorClass =
  "mt-1 flex items-start gap-1 text-[11px] font-medium text-rose-600";

export const fieldHelperClass = "mt-1 text-[11px] text-gray-400";

const BASE_FIELD =
  "w-full rounded-lg border bg-white text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";

const NEUTRAL_FIELD =
  "border-gray-200 hover:border-gray-300 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";

const ERROR_FIELD =
  "border-rose-300 hover:border-rose-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100";

export const getFieldClass = (hasError?: boolean, extra = "") =>
  `${BASE_FIELD} ${hasError ? ERROR_FIELD : NEUTRAL_FIELD} ${extra}`;

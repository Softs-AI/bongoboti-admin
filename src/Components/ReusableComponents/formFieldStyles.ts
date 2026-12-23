/** Shared look for every admin form control. */

export const fieldWrapperClass = "mb-4 w-full";

export const fieldLabelClass =
  "mb-1.5 flex items-center gap-1 text-xs font-medium text-gray-700";

export const fieldErrorClass =
  "mt-1.5 flex items-start gap-1 text-xs text-red-600";

export const fieldHelperClass = "mt-1.5 text-xs text-gray-500";

// Inputs and selects are 36px tall; textareas set their own height.
const BASE_FIELD =
  "w-full rounded-md border bg-white text-sm text-gray-900 outline-none transition-colors duration-150 not-[textarea]:h-9 placeholder:text-gray-400 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500";

const NEUTRAL_FIELD =
  "border-gray-300 hover:border-gray-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 disabled:hover:border-gray-300";

const ERROR_FIELD =
  "border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-600/15";

export const getFieldClass = (hasError?: boolean, extra = "") =>
  `${BASE_FIELD} ${hasError ? ERROR_FIELD : NEUTRAL_FIELD} ${extra}`;

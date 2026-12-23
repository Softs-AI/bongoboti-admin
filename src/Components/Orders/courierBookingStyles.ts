/** Shared look of the four courier booking forms. */
export const bookingFormClass = "flex min-h-0 flex-1 flex-col";

export const bookingBodyClass =
  "min-h-0 flex-1 divide-y divide-line overflow-y-auto px-5";

export const bookingLabelClass =
  "flex flex-col gap-1.5 text-xs font-medium text-gray-700";

const control =
  "w-full rounded-md border bg-white px-3 text-sm font-normal text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500";

export const bookingControlClass = (hasError: boolean, extra = "h-9") =>
  `${control} ${hasError ? "border-red-500" : "border-gray-300"} ${extra}`;

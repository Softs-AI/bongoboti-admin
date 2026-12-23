export type TableAlign = "left" | "center" | "right";
export type TableDensity = "regular" | "compact";

/** Cell classes behind Th and Td, shared with markup that can't use them yet. */
export const TH_CLASS =
  "sticky top-0 z-10 h-9 border-b border-line bg-gray-50 px-3 text-xs font-medium whitespace-nowrap text-gray-500 first:pl-5 last:pr-5";

export const TD_CLASS =
  "border-b border-line px-3 align-middle text-ui text-gray-700 first:pl-5 last:pr-5 [tbody:last-child>tr:last-child>&]:border-b-0";

export const TD_DENSITY: Record<TableDensity, string> = {
  regular: "h-11 py-2",
  compact: "h-9 py-1.5",
};

/** Cells inherit this background, so a sticky cell always covers what is under it. */
export const TR_CLASS =
  "group/row bg-surface transition-colors duration-150 hover:bg-gray-50";

export const TR_SELECTED_CLASS = "group/row bg-brand-50";

// Separate borders keep the hairline under the sticky header while scrolling.
export const TABLE_CLASS = "w-full border-separate border-spacing-0";

export const ALIGN_CLASS: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right tabular-nums",
};

const EDGE =
  "after:pointer-events-none after:absolute after:top-0 after:-bottom-px after:w-3 after:opacity-0 after:transition-opacity after:duration-150";

/** The shadow shows only while content is hidden on that side (see TableScroll). */
export const STICKY_CLASS = {
  left: `sm:sticky sm:bg-inherit ${EDGE} max-sm:after:hidden after:left-full after:shadow-[inset_10px_0_8px_-8px_rgb(25_22_26/0.16)] group-data-[hidden-start]/table:after:opacity-100`,
  right: `sticky right-0 bg-inherit ${EDGE} after:right-full after:shadow-[inset_-10px_0_8px_-8px_rgb(25_22_26/0.16)] group-data-[hidden-end]/table:after:opacity-100`,
} as const;

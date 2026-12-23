export type ControlSize = "sm" | "md" | "lg";

export interface ControlState {
  size?: ControlSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Tinted look for a toolbar filter that is set. */
  active?: boolean;
}

/** 16px on touch screens stops iOS from zooming into the field. */
export const CONTROL_TEXT: Record<ControlSize, string> = {
  sm: "text-ui pointer-coarse:text-base",
  md: "text-sm pointer-coarse:text-base",
  lg: "text-sm pointer-coarse:text-base",
};

export const CONTROL_HEIGHT: Record<ControlSize, string> = {
  sm: "h-(--control-sm)",
  md: "h-(--control-md)",
  lg: "h-(--control-lg)",
};

/** Space between the border and the text. */
export const CONTROL_PADDING: Record<ControlSize, string> = {
  sm: "px-2.5",
  md: "px-3",
  lg: "px-3",
};

const BASE =
  "w-full min-w-0 rounded-md border outline-none transition-[color,background-color,border-color,box-shadow] duration-150";

const FOCUS =
  "focus-within:border-brand-600 focus-within:ring-3 focus-within:ring-brand-600/12";

/**
 * The one source for how a form control looks: border, surface, text and every
 * state. `focus-within` also matches the element itself, so the same string
 * works on an input, a trigger button or a wrapper around an input.
 */
export const controlClass = (
  {
    size = "md",
    invalid = false,
    disabled = false,
    readOnly = false,
    active = false,
  }: ControlState = {},
  extra = "",
) => {
  const look = disabled
    ? "cursor-not-allowed border-line bg-gray-100 text-gray-500"
    : invalid
      ? "border-red-500 bg-surface text-gray-900 shadow-control focus-within:border-red-500 focus-within:ring-3 focus-within:ring-red-500/15"
      : readOnly
        ? `border-line bg-gray-50 text-gray-700 ${FOCUS}`
        : active
          ? `border-brand-300 bg-brand-50 text-brand-700 shadow-control ${FOCUS}`
          : `border-field bg-surface text-gray-900 shadow-control not-focus-within:hover:border-gray-400 ${FOCUS}`;
  return `${BASE} ${CONTROL_TEXT[size]} ${look} ${extra}`.trim();
};

/** Reset for an input that sits inside a wrapper carrying `controlClass`. */
export const BARE_INPUT =
  "min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-gray-500 disabled:cursor-not-allowed autofill:shadow-[inset_0_0_0_100px_var(--color-surface)]";

/** Small button inside a control: clear, show password. */
export const INNER_BUTTON =
  "inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-offset-0 [&>svg]:size-3.5";

/** Surface of every menu, list and calendar a control opens. */
export const POPOVER_PANEL =
  "z-[120] rounded-lg bg-surface shadow-popover outline-none transition duration-150 ease-out [--anchor-gap:4px] [--anchor-padding:8px] data-closed:scale-98 data-closed:opacity-0";

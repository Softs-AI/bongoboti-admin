export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "danger-soft";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "relative inline-flex shrink-0 items-center justify-center rounded-md font-medium whitespace-nowrap select-none transition-[color,background-color,border-color,box-shadow] duration-150 [&_svg]:shrink-0 disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress aria-busy:opacity-100";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-600 text-white shadow-primary enabled:hover:bg-brand-700 enabled:active:bg-brand-800 [a&]:hover:bg-brand-700 [a&]:active:bg-brand-800",
  secondary:
    "border border-field bg-surface text-gray-700 shadow-control enabled:hover:bg-gray-50 enabled:hover:text-gray-900 enabled:active:bg-gray-100 enabled:active:shadow-none data-open:bg-gray-100 [a&]:hover:bg-gray-50 [a&]:hover:text-gray-900 [a&]:active:bg-gray-100",
  outline:
    "border border-gray-400/60 text-gray-700 enabled:hover:border-gray-400 enabled:hover:bg-gray-900/4 enabled:hover:text-gray-900 enabled:active:bg-gray-900/8 data-open:bg-gray-900/8 [a&]:hover:bg-gray-900/4 [a&]:hover:text-gray-900",
  ghost:
    "text-gray-600 enabled:hover:bg-gray-100 enabled:hover:text-gray-900 enabled:active:bg-gray-200 data-open:bg-gray-100 data-open:text-gray-900 [a&]:hover:bg-gray-100 [a&]:hover:text-gray-900 [a&]:active:bg-gray-200",
  danger:
    "bg-red-600 text-white shadow-control enabled:hover:bg-red-700 enabled:active:bg-red-800",
  "danger-soft":
    "border border-field bg-surface text-red-700 shadow-control enabled:hover:border-red-300 enabled:hover:bg-red-50 enabled:active:bg-red-100 enabled:active:shadow-none",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-(--control-sm) gap-1.5 px-2.5 text-ui [&>svg]:size-3.5",
  md: "h-(--control-md) gap-2 px-3.5 text-sm [&>svg]:size-4",
  lg: "h-(--control-lg) gap-2 px-4 text-sm [&>svg]:size-4",
};

/** Same look for `<Link>` / `<a>` elements that act as buttons. */
export const buttonClass = (
  variant: ButtonVariant = "secondary",
  size: ButtonSize = "md",
  extra = "",
) => `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${extra}`.trim();

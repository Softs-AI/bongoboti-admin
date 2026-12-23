import { ComponentPropsWithRef, ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";
import { buttonClass, ButtonSize, ButtonVariant } from "./buttonClass";
import { Menu } from "./overlay/Menu";
import type { MenuItemDef } from "./overlay/menuItems";

const Spinner = () => (
  <span
    aria-hidden
    className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
  />
);

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconEnd?: ReactNode;
  /** Shows a spinner, blocks clicks and keeps the width. */
  loading?: boolean;
}

export const Button = ({
  variant = "secondary",
  size = "md",
  icon,
  iconEnd,
  loading = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...rest
}: ButtonProps) => {
  // With an icon the spinner takes its place; without one it covers the label.
  const covered = loading && !icon;
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass(variant, size, className)}
      {...rest}
    >
      {loading && icon ? <Spinner /> : icon}
      {covered ? (
        <>
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner />
          </span>
          <span className="opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
      {iconEnd}
    </button>
  );
};

export interface IconButtonProps extends ComponentPropsWithRef<"button"> {
  /** Required: becomes the accessible name and the tooltip. */
  label: string;
  /** `inverse` sits on the brand-coloured header. */
  tone?: "neutral" | "danger" | "inverse";
  size?: ButtonSize;
}

const ICON_SIZES: Record<ButtonSize, string> = {
  sm: "size-(--control-sm)",
  md: "size-(--control-md)",
  lg: "size-(--control-lg)",
};

const ICON_TONES = {
  neutral:
    "text-gray-500 enabled:hover:bg-gray-100 enabled:hover:text-gray-900 enabled:active:bg-gray-200",
  danger:
    "text-gray-500 enabled:hover:bg-red-50 enabled:hover:text-red-700 enabled:active:bg-red-100",
  inverse:
    "text-white/80 enabled:hover:bg-white/10 enabled:hover:text-white enabled:active:bg-white/15",
};

export const IconButton = ({
  label,
  tone = "neutral",
  size = "sm",
  type = "button",
  className = "",
  children,
  ...rest
}: IconButtonProps) => (
  <button
    type={type}
    aria-label={label}
    title={label}
    className={`inline-flex shrink-0 items-center justify-center rounded-md transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 ${ICON_SIZES[size]} ${ICON_TONES[tone]} ${className}`}
    {...rest}
  >
    {children}
  </button>
);

/** Items of a button menu; the same shape as in every other menu. */
export type ButtonMenuItem = MenuItemDef;

/** Button that opens a menu of related actions. */
export const DropdownButton = ({
  label,
  items,
  variant = "secondary",
  size = "md",
  icon,
  disabled,
  className = "",
}: {
  label: ReactNode;
  items: ButtonMenuItem[];
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}) => (
  <Menu
    items={items}
    trigger={
      <button
        type="button"
        disabled={disabled}
        className={buttonClass(variant, size, className)}
      >
        {icon}
        {label}
        <FiChevronDown aria-hidden className="-mr-1 opacity-70" />
      </button>
    }
  />
);

/** A main action with variations of it behind the arrow. */
export const SplitButton = ({
  items,
  menuLabel = "More options",
  variant = "primary",
  size = "md",
  className = "",
  ...button
}: ButtonProps & { items: ButtonMenuItem[]; menuLabel?: string }) => (
  <span className={`inline-flex ${className}`}>
    <Button
      {...button}
      variant={variant}
      size={size}
      className="rounded-r-none focus-visible:z-10"
    />
    <Menu
      items={items}
      trigger={
        <button
          type="button"
          aria-label={menuLabel}
          title={menuLabel}
          disabled={button.disabled || button.loading}
          className={buttonClass(
            variant,
            size,
            `rounded-l-none px-2! ${
              variant === "primary" || variant === "danger"
                ? "ml-px"
                : "-ml-px"
            }`,
          )}
        >
          <FiChevronDown aria-hidden />
        </button>
      }
    />
  </span>
);

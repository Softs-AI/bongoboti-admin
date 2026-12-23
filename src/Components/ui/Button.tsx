import { ButtonHTMLAttributes, ReactNode } from "react";
import { buttonClass, ButtonSize, ButtonVariant } from "./buttonClass";

const Spinner = () => (
  <span
    aria-hidden
    className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
  />
);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  /** Shows a spinner in place of the icon and blocks clicks. */
  loading?: boolean;
}

export const Button = ({
  variant = "secondary",
  size = "md",
  icon,
  loading = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={buttonClass(variant, size, className)}
    {...rest}
  >
    {loading ? <Spinner /> : icon}
    {children}
  </button>
);

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: becomes the accessible name and the tooltip. */
  label: string;
  /** `inverse` sits on the brand-coloured header. */
  tone?: "neutral" | "danger" | "inverse";
  size?: ButtonSize;
}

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
    className={`inline-flex shrink-0 items-center justify-center rounded-md transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 ${
      size === "sm" ? "size-8" : "size-9"
    } ${
      tone === "danger"
        ? "text-gray-500 hover:bg-red-50 hover:text-red-700"
        : tone === "inverse"
          ? "text-white/80 hover:bg-white/10 hover:text-white"
          : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
    } ${className}`}
    {...rest}
  >
    {children}
  </button>
);

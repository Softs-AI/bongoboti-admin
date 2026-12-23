import { ReactNode } from "react";

export type Tone =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info";

const TONES: Record<Tone, string> = {
  neutral: "bg-gray-100 text-gray-700",
  brand: "bg-brand-100 text-brand-700",
  success: "bg-emerald-50 text-emerald-800",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-red-50 text-red-700",
  info: "bg-blue-50 text-blue-700",
};

const DOTS: Record<Tone, string> = {
  neutral: "bg-gray-400",
  brand: "bg-brand-600",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-blue-500",
};

/** Status label. Use only for state, never as decoration around plain text. */
export const Badge = ({
  tone = "neutral",
  dot = false,
  className = "",
  children,
}: {
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${TONES[tone]} ${className}`}
  >
    {dot ? (
      <span aria-hidden className={`size-1.5 rounded-full ${DOTS[tone]}`} />
    ) : null}
    {children}
  </span>
);

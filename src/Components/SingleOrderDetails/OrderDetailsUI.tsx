import { ReactNode } from "react";
import { getStatusTone } from "./orderDetailsHelpers";

/** White surface with an optional titled header and right-side action slot. */
export const Card = ({
  title,
  icon,
  action,
  children,
  bodyClassName = "p-4",
  className = "",
}: {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  bodyClassName?: string;
  className?: string;
}) => (
  <section
    className={`overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm ${className}`}
  >
    {title ? (
      <header className="flex items-center justify-between gap-2 border-b border-gray-100 bg-gray-50/60 px-4 py-2.5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
          {icon ? (
            <span className="flex size-6 items-center justify-center rounded-md bg-[#8a1538]/10 text-[#8a1538]">
              {icon}
            </span>
          ) : null}
          {title}
        </h2>
        {action}
      </header>
    ) : null}
    <div className={bodyClassName}>{children}</div>
  </section>
);

export const InfoRow = ({
  label,
  value,
  valueClassName = "",
}: {
  label: string;
  value?: ReactNode;
  valueClassName?: string;
}) => (
  <div className="flex items-start justify-between gap-3 py-1 text-xs">
    <span className="shrink-0 text-gray-500">{label}</span>
    <span
      className={`text-right font-medium break-words text-gray-800 ${valueClassName}`}
    >
      {value === undefined || value === null || value === "" ? (
        <span className="text-gray-300">—</span>
      ) : (
        value
      )}
    </span>
  </div>
);

export const MoneyRow = ({
  label,
  value,
  sign,
  tone = "default",
  strong,
}: {
  label: string;
  value: string;
  sign?: "+" | "-";
  tone?: "default" | "positive" | "negative" | "brand";
  strong?: boolean;
}) => {
  const toneClass =
    tone === "positive"
      ? "text-emerald-700"
      : tone === "negative"
        ? "text-rose-600"
        : tone === "brand"
          ? "text-[#8a1538]"
          : "text-gray-800";

  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span
        className={`text-xs ${strong ? "font-semibold text-gray-800" : "text-gray-500"}`}
      >
        {label}
      </span>
      <span
        className={`${strong ? "text-sm font-bold" : "text-xs font-medium"} ${toneClass}`}
      >
        {sign ? `${sign} ` : ""}
        {value}
      </span>
    </div>
  );
};

export const StatusBadge = ({
  status,
  size = "md",
}: {
  status?: string;
  size?: "sm" | "md";
}) => {
  const tone = getStatusTone(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ring-1 ring-inset ${tone.badge} ${
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      } font-semibold`}
    >
      <span className={`size-1.5 rounded-full ${tone.dot}`} />
      {status || "Unknown"}
    </span>
  );
};

/** Small neutral chip used for metadata beside the order title. */
export const MetaChip = ({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
    {icon}
    {children}
  </span>
);

export const FieldLabel = ({ children }: { children: ReactNode }) => (
  <label className="mb-1 block text-[11px] font-medium text-gray-600">
    {children}
  </label>
);

export const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";

export const selectClass = `${inputClass} cursor-pointer appearance-none pr-8`;

export const primaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#8a1538] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none";

export const secondaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/5 hover:text-[#8a1538] disabled:cursor-not-allowed disabled:opacity-50";

import { ReactNode } from "react";
import { imageUrl } from "./customerProfileUtils";

export const Card = ({
  title,
  action,
  children,
  className = "",
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section className={`min-w-0 rounded-xl border border-gray-200 bg-white ${className}`}>
    {title ? (
      <header className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {action}
      </header>
    ) : null}
    <div className="p-4">{children}</div>
  </section>
);

export const Kpi = ({
  label,
  value,
  hint,
  tone = "text-gray-900",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: string;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
    <p className="text-[11px] font-medium tracking-wide text-gray-500 uppercase">{label}</p>
    <p className={`mt-1 text-xl font-bold tabular-nums ${tone}`}>{value}</p>
    {hint ? <p className="mt-0.5 truncate text-xs text-gray-500">{hint}</p> : null}
  </div>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-400">
    {children}
  </p>
);

export const Thumb = ({ src, alt = "", size = "h-10 w-10" }: { src?: string; alt?: string; size?: string }) => (
  <span className={`${size} block shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50`}>
    {src ? (
      <img src={imageUrl(src)} alt={alt} loading="lazy" className="h-full w-full object-contain" />
    ) : null}
  </span>
);

/** Horizontal bars: share of the largest value. */
export const BarList = ({
  rows,
  format,
  color = "bg-[#8a1538]",
}: {
  rows: { key: string; label: ReactNode; value: number; sub?: ReactNode; color?: string }[];
  format: (value: number) => ReactNode;
  color?: string;
}) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="min-w-0 truncate font-medium text-gray-700">{row.label}</span>
            <span className="shrink-0 text-gray-500 tabular-nums">
              {row.sub ? <span className="mr-2 text-gray-400">{row.sub}</span> : null}
              <span className="font-semibold text-gray-900">{format(row.value)}</span>
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${row.color ?? color}`}
              style={{ width: `${Math.max(3, (row.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};

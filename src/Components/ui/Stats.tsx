import { ReactNode } from "react";

export interface StatItem {
  key: string;
  label: string;
  value: ReactNode;
  /** Secondary line, e.g. an amount or a share. */
  hint?: ReactNode;
  /** Percent change against the comparison period. */
  delta?: number;
  /** Set when a rise is bad news (cancellations, returns). */
  invertDelta?: boolean;
  onClick?: () => void;
  active?: boolean;
}

const COLUMNS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5",
  6: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-6",
  7: "grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7",
  8: "grid-cols-2 lg:grid-cols-4 2xl:grid-cols-8",
};

export const Delta = ({
  value,
  invert = false,
}: {
  value: number;
  invert?: boolean;
}) => {
  if (!Number.isFinite(value)) return null;
  const flat = Math.abs(value) < 0.05;
  const good = invert ? value < 0 : value > 0;
  return (
    <span
      className={`text-xs font-medium tabular-nums ${
        flat ? "text-gray-500" : good ? "text-emerald-700" : "text-red-700"
      }`}
    >
      {flat ? "" : value > 0 ? "+" : "−"}
      {Math.abs(value).toFixed(1)}%
    </span>
  );
};

/** Related figures in one bordered strip split by hairlines. */
export const StatStrip = ({
  items,
  className = "",
}: {
  items: StatItem[];
  className?: string;
}) => (
  <div
    className={`shrink-0 overflow-hidden rounded-lg border border-line bg-surface shadow-panel ${className}`}
  >
    {/* Cells draw their own right and bottom hairline, and the outer ones fall
        under the frame, so a short last row stays plain white. */}
    <div
      className={`-mr-px -mb-px grid ${
        COLUMNS[Math.min(items.length, 8)] ?? COLUMNS[4]
      }`}
    >
    {items.map((item) => {
      const body = (
        <>
          <span className="block truncate text-xs font-medium text-gray-500">
            {item.label}
          </span>
          <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="text-lg leading-7 font-semibold text-gray-900 tabular-nums">
              {item.value}
            </span>
            {item.delta !== undefined && Number.isFinite(item.delta) ? (
              <Delta value={item.delta} invert={item.invertDelta} />
            ) : null}
          </span>
          {item.hint ? (
            <span className="block text-xs text-gray-500 tabular-nums">
              {item.hint}
            </span>
          ) : null}
        </>
      );
      const cell = `min-w-0 border-r border-b border-line px-4 py-3 text-left ${
        item.active ? "bg-brand-50 shadow-[inset_0_-2px_0] shadow-brand-600" : ""
      }`;
      return item.onClick ? (
        <button
          key={item.key}
          type="button"
          aria-pressed={item.active}
          onClick={item.onClick}
          className={`${cell} transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2`}
        >
          {body}
        </button>
      ) : (
        <div key={item.key} className={cell}>
          {body}
        </div>
      );
    })}
    </div>
  </div>
);

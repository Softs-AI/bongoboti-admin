import { Children, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Delta } from "../Stats";

export interface KpiProps {
  label: ReactNode;
  value: ReactNode;
  /** This period and the last one; prints the percent and plain difference. */
  change?: {
    current?: number;
    previous?: number;
    format: (value: number) => string;
    /** Set when a rise is bad news (cancellations, returns). */
    invert?: boolean;
    /** What it is measured against, e.g. "vs 21 Dec". */
    versus?: string;
  };
  hint?: ReactNode;
  /** Makes the label a link to the records behind the figure. */
  to?: string;
  /** The one figure the period is judged by. First in the row. */
  emphasis?: boolean;
}

/** Percent and plain difference. Silent when neither period has a figure. */
export const Change = ({
  current = 0,
  previous,
  format,
  invert = false,
  versus,
}: NonNullable<KpiProps["change"]>) => {
  if (previous === undefined || (!current && !previous)) return null;
  const difference = current - previous;
  return (
    <p className="text-xs text-gray-500 tabular-nums">
      {difference === 0 ? (
        "No change"
      ) : (
        <>
          {previous ? (
            <>
              <Delta
                value={(difference / Math.abs(previous)) * 100}
                invert={invert}
              />{" "}
            </>
          ) : null}
          {difference > 0 ? "+" : "−"}
          {format(Math.abs(difference))}
        </>
      )}
      {versus ? (
        <>
          {" "}
          <span className="whitespace-nowrap">{versus}</span>
        </>
      ) : null}
    </p>
  );
};

/** Label, figure and change. Sits in a `KpiRow`. */
export const Kpi = ({
  label,
  value,
  change,
  hint,
  to,
  emphasis = false,
}: KpiProps) => (
  <div
    className={`min-w-0 bg-surface px-5 py-4 ${
      emphasis ? "flex-[1.5]" : "flex-1"
    }`}
  >
    <p className="text-xs font-medium text-gray-500">
      {to ? (
        <Link
          to={to}
          className="rounded-sm underline decoration-gray-300 underline-offset-2 transition-colors hover:text-brand-600"
        >
          {label}
        </Link>
      ) : (
        label
      )}
    </p>
    <p
      className={`mt-1 font-semibold break-words text-gray-900 tabular-nums ${
        emphasis ? "text-3xl tracking-tight" : "text-figure"
      }`}
    >
      {value}
    </p>
    {change ? (
      <div className="mt-0.5">
        <Change {...change} />
      </div>
    ) : null}
    {hint ? (
      <div className="mt-0.5 text-xs text-gray-500 tabular-nums">{hint}</div>
    ) : null}
  </div>
);

/** Headline figures of a page in one strip, split by hairlines. */
export const KpiRow = ({
  label = "Key figures",
  bare = false,
  className = "",
  children,
}: {
  label?: string;
  /** Drops the frame, for a row at the top of a Panel. */
  bare?: boolean;
  className?: string;
  children: ReactNode;
}) => {
  const items = Children.toArray(children);
  return (
    <div
      role="group"
      aria-label={label}
      className={`@container shrink-0 overflow-hidden ${
        bare ? "" : "rounded-lg border border-line shadow-panel"
      } ${className}`}
    >
      {/* Two columns until every figure fits on one line. With an odd number
          the first takes a whole row, so the grid never has a hole. */}
      <div
        className={`grid grid-cols-2 gap-px bg-line ${
          items.length > 4
            ? "@5xl:flex"
            : items.length > 3
              ? "@3xl:flex"
              : "@xl:flex"
        } ${items.length % 2 ? "[&>*:first-child]:col-span-2" : ""}`}
      >
        {items}
      </div>
    </div>
  );
};

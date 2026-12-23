import { ReactNode } from "react";

export interface TotalLine {
  label: ReactNode;
  value: ReactNode;
  /** A sum of the lines above it. */
  strong?: boolean;
  hidden?: boolean;
}

/** Money lines of an order, ending in the one figure that has to be right. */
const OrderTotals = ({
  lines,
  result,
  className = "",
}: {
  lines: TotalLine[];
  result: { label: ReactNode; value: ReactNode };
  className?: string;
}) => (
  <dl className={`text-sm ${className}`}>
    {lines
      .filter((line) => !line.hidden)
      .map((line, index) => (
        <div
          key={index}
          className={`flex items-baseline justify-between gap-4 py-1 ${
            line.strong
              ? "mt-1 border-t border-line pt-2 font-semibold text-gray-900"
              : "text-gray-700"
          }`}
        >
          <dt className="min-w-0">{line.label}</dt>
          <dd className="shrink-0 tabular-nums">{line.value}</dd>
        </div>
      ))}
    <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-line pt-3 font-semibold text-gray-900">
      <dt>{result.label}</dt>
      <dd className="shrink-0 text-lg tabular-nums">{result.value}</dd>
    </div>
  </dl>
);

export default OrderTotals;

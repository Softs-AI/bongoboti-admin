import { ReactNode, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { Button } from "../Button";
import { ChartEmpty } from "./ChartStates";
import { formatNumber, percentOf } from "./format";
import { valueFormatter } from "./theme";
import type { ChartFormat } from "./types";

export interface RankedItem {
  name: string;
  value: number;
}

/** Rows shown before "Show all". */
const TOP = 6;

/**
 * Largest first: name, figure, share of the total and a thin bar for scale.
 * A long list shows its top rows and a button for the rest.
 */
export const RankedBars = ({
  label,
  title,
  items,
  format = "number",
  scale = "share",
  empty,
}: {
  /** Accessible name; `title` is used when that is plain text. */
  label?: string;
  title?: ReactNode;
  items: RankedItem[];
  format?: ChartFormat;
  /** `share` fills to the percent of the total, `peak` to the largest item. */
  scale?: "share" | "peak";
  empty?: string;
}) => {
  const [showAll, setShowAll] = useState(false);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const rows = [...items].sort((a, b) => b.value - a.value);
  // One hidden row would cost as much space as the button.
  const isLong = rows.length > TOP + 1;
  const visible = isLong && !showAll ? rows.slice(0, TOP) : rows;
  const peak = rows[0]?.value ?? 0;
  const formatValue = valueFormatter(format);

  return (
    <div className="min-w-0">
      {title ? (
        <h3 className="mb-3 flex items-baseline justify-between gap-3 text-xs font-medium text-gray-500">
          <span className="min-w-0 truncate">{title}</span>
          {total ? (
            <span className="shrink-0 font-normal tabular-nums">
              {formatValue(total)} total
            </span>
          ) : null}
        </h3>
      ) : null}
      {total ? (
        <ul
          aria-label={label ?? (typeof title === "string" ? title : undefined)}
          className="m-0 flex list-none flex-col gap-3 p-0"
        >
          {visible.map(({ name, value }, index) => {
            const share = percentOf(value, total);
            return (
              <li key={`${name}-${index}`} className="m-0 text-ui">
                <div className="flex items-baseline justify-between gap-3">
                  <span
                    className="min-w-0 truncate text-gray-700 first-letter:uppercase"
                    title={name}
                  >
                    {name}
                  </span>
                  <span className="shrink-0 font-medium text-gray-900 tabular-nums">
                    {formatValue(value)}
                    <span className="ml-1 inline-block w-12 text-right text-xs font-normal text-gray-500">
                      {formatNumber(share)}%
                    </span>
                  </span>
                </div>
                <div
                  aria-hidden
                  className="mt-1.5 h-1 overflow-hidden rounded-full bg-gray-100"
                >
                  <div
                    className="h-full rounded-full bg-chart-1"
                    style={{
                      width: `${scale === "peak" ? percentOf(value, peak) : share}%`,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ChartEmpty message={empty} />
      )}
      {total && isLong ? (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 -ml-2.5"
          aria-expanded={showAll}
          icon={
            <FiChevronDown aria-hidden className={showAll ? "rotate-180" : ""} />
          }
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer" : `Show all ${rows.length}`}
        </Button>
      ) : null}
    </div>
  );
};

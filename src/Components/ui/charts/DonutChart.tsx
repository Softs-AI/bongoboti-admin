import { ChartEmpty } from "./ChartStates";
import { percentOf } from "./format";
import { Plot } from "./Plot";
import type { RankedItem } from "./RankedBars";
import { CHART_COLORS, donutOptions, TONE_COLORS, valueFormatter } from "./theme";
import type { ChartFormat, SeriesTone } from "./types";

const MAX_SLICES = 5;

/** Shares of a whole. Past five slices the smallest are added up as "Other". */
export const DonutChart = ({
  label,
  items,
  format = "number",
  totalLabel = "Total",
  size = 176,
  stacked = false,
  empty,
}: {
  label: string;
  items: (RankedItem & { tone?: SeriesTone })[];
  format?: ChartFormat;
  totalLabel?: string;
  size?: number;
  /** Always puts the list under the ring, for a tall narrow panel. */
  stacked?: boolean;
  empty?: string;
}) => {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  if (!total) return <ChartEmpty message={empty} />;

  const ranked = items
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);
  const slices =
    ranked.length > MAX_SLICES
      ? [
          ...ranked.slice(0, MAX_SLICES),
          {
            name: "Other",
            value: ranked
              .slice(MAX_SLICES)
              .reduce((sum, item) => sum + item.value, 0),
            tone: "neutral" as const,
          },
        ]
      : ranked;
  const colors = slices.map((slice, index) =>
    slice.tone ? TONE_COLORS[slice.tone] : CHART_COLORS[index],
  );
  const formatValue = valueFormatter(format);

  return (
    <div
      className={`flex items-center justify-center gap-x-8 ${
        stacked ? "flex-col gap-y-6" : "flex-wrap gap-y-4"
      }`}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <Plot
          label={label}
          type="donut"
          height={size}
          series={slices.map((slice) => slice.value)}
          options={donutOptions(slices, colors, formatValue)}
        />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-semibold text-gray-900 tabular-nums">
            {formatValue(total)}
          </span>
          <span className="text-xs text-gray-500">{totalLabel}</span>
        </div>
      </div>
      <ul
        className={`m-0 flex list-none flex-col p-0 text-ui ${
          stacked ? "w-full gap-2.5" : "min-w-44 flex-1 gap-2"
        }`}
      >
        {slices.map((slice, index) => (
          <li key={slice.name} className="m-0 flex items-center gap-2">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full"
              style={{ background: colors[index] }}
            />
            <span className="min-w-0 truncate text-gray-700" title={slice.name}>
              {slice.name}
            </span>
            <span className="ml-auto shrink-0 pl-3 font-medium text-gray-900 tabular-nums">
              {formatValue(slice.value)}
            </span>
            <span className="w-12 shrink-0 text-right text-xs text-gray-500 tabular-nums">
              {percentOf(slice.value, total)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

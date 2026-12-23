import { percentOf } from "../ReportsUI/reportFormatters";

interface Props {
  title: string;
  labels: string[];
  series: number[];
  emptyMessage?: string;
}

/** Ranked list of shares: name, count and percent, with a thin bar for scale. */
const ShareBars = ({
  title,
  labels,
  series,
  emptyMessage = "No data for this period.",
}: Props) => {
  const total = series.reduce((sum, value) => sum + value, 0);
  const rows = labels
    .map((label, index) => ({ label, value: series[index] ?? 0 }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="min-w-0">
      <h3 className="flex items-baseline justify-between gap-2 text-xs font-medium text-gray-500">
        {title}
        {total ? <span className="tabular-nums">{total} total</span> : null}
      </h3>
      {total ? (
        <ul className="m-0 mt-2 flex max-h-72 list-none flex-col gap-2.5 overflow-y-auto p-0">
          {rows.map(({ label, value }) => {
            const share = percentOf(value, total);
            return (
              <li key={label} className="m-0 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span
                    className="truncate text-gray-700 first-letter:uppercase"
                    title={label}
                  >
                    {label === "not-found" ? "Unknown" : label || "Unknown"}
                  </span>
                  <span className="shrink-0 font-medium text-gray-900 tabular-nums">
                    {value}
                    <span className="ml-1.5 inline-block w-12 text-right text-xs font-normal text-gray-500">
                      {share}%
                    </span>
                  </span>
                </div>
                <div aria-hidden className="mt-1 h-1 rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-brand-600"
                    style={{ width: `${share}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-gray-500">{emptyMessage}</p>
      )}
    </div>
  );
};

export default ShareBars;

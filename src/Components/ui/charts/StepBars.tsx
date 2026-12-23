import { ChartEmpty } from "./ChartStates";
import { formatNumber, percentOf } from "./format";
import type { RankedItem } from "./RankedBars";

/** Steps of a path in their own order, each as a share of the first one. */
export const StepBars = ({
  label,
  steps,
  empty,
}: {
  label: string;
  steps: RankedItem[];
  empty?: string;
}) => {
  const first = steps[0]?.value ?? 0;
  if (!first) return <ChartEmpty message={empty} />;

  return (
    <ol aria-label={label} className="m-0 flex list-none flex-col justify-between gap-4 p-0">
      {steps.map(({ name, value }) => {
        const share = percentOf(value, first);
        return (
          <li key={name} className="m-0 text-ui">
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-gray-700">{name}</span>
              <span className="shrink-0 font-medium text-gray-900 tabular-nums">
                {formatNumber(value)}
                <span className="ml-1 inline-block w-12 text-right text-xs font-normal text-gray-500">
                  {formatNumber(share)}%
                </span>
              </span>
            </div>
            <div
              aria-hidden
              className="mt-1.5 h-2.5 overflow-hidden rounded-sm bg-gray-100"
            >
              <div
                className="h-full rounded-sm bg-chart-1"
                style={{ width: `${Math.min(share, 100)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
};

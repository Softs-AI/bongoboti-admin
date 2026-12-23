import { TrafficTimelinePoint } from "@/Types/systemHealthTypes";
import { useMemo } from "react";
import { STATUS_SERIES_COLORS } from "../ReusableComponents/Graphs/chartOptions";
import { formatClock } from "./systemHealthHelpers";

/**
 * Requests-per-second against errors. Inline SVG rather than a chart library:
 * this repaints every two seconds and canvas charts tear down on each update.
 */
const RequestTrafficChart = ({
  points,
  height = 220,
}: {
  points: TrafficTimelinePoint[];
  height?: number;
}) => {
  const { requestArea, requestLine, errorLine, max, ticks, labels } =
    useMemo(() => {
      const peak = Math.max(
        ...points.map((point) => point.requests),
        ...points.map((point) => point.errors),
        1
      );
      // Round the axis up to something readable (10, 20, 50 ...).
      const axisMax = Math.max(Math.ceil(peak / 5) * 5, 5);
      const step = points.length > 1 ? 100 / (points.length - 1) : 100;

      const toPath = (key: "requests" | "errors") =>
        points
          .map((point, index) => {
            const x = index * step;
            const y = 100 - (point[key] / axisMax) * 100;
            return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
          })
          .join(" ");

      const requests = toPath("requests");

      const tickValues = [0, 0.25, 0.5, 0.75, 1].map((fraction) =>
        Math.round(axisMax * fraction)
      );

      const labelIndexes = points.length
        ? [0, Math.floor(points.length / 3), Math.floor((points.length * 2) / 3), points.length - 1]
        : [];

      return {
        requestLine: requests,
        requestArea: points.length ? `${requests} L100,100 L0,100 Z` : "",
        errorLine: toPath("errors"),
        max: axisMax,
        ticks: Array.from(new Set(tickValues)).reverse(),
        labels: labelIndexes.map((index) => ({
          position: (index / Math.max(points.length - 1, 1)) * 100,
          time: points[index]?.time,
        })),
      };
    }, [points]);

  if (!points.length) {
    return (
      <div
        className="flex items-center justify-center text-sm text-gray-500"
        style={{ height }}
      >
        Waiting for request data
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        {/* y axis */}
        <div
          className="flex w-8 shrink-0 flex-col justify-between text-right text-xs leading-none text-gray-500 tabular-nums"
          style={{ height }}
        >
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>

        <div className="relative flex-1" style={{ height }}>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="size-full"
            role="img"
            aria-label={`Requests per second, peak ${max}`}
          >
            {[0, 25, 50, 75, 100].map((line) => (
              <line
                key={line}
                x1="0"
                x2="100"
                y1={line}
                y2={line}
                stroke="#e5e7eb"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}

            <path d={requestArea} fill={STATUS_SERIES_COLORS["In Progress"]} fillOpacity="0.07" />
            <path
              d={requestLine}
              fill="none"
              stroke={STATUS_SERIES_COLORS["In Progress"]}
              strokeWidth="1.6"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={errorLine}
              fill="none"
              stroke={STATUS_SERIES_COLORS.Cancelled}
              strokeWidth="1.4"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </div>

      {/* x axis */}
      <div className="relative mt-1 ml-10 h-4">
        {labels.map((label, index) => (
          <span
            key={index}
            className={`absolute text-xs whitespace-nowrap text-gray-500 tabular-nums ${
              index === 1 || index === 2 ? "max-sm:hidden" : ""
            }`}
            style={{
              left: `${label.position}%`,
              transform:
                index === 0
                  ? "translateX(0)"
                  : index === labels.length - 1
                    ? "translateX(-100%)"
                    : "translateX(-50%)",
            }}
          >
            {formatClock(label.time)}
          </span>
        ))}
      </div>
    </div>
  );
};

export default RequestTrafficChart;

import { TrafficPoint } from "@/Types/systemHealthTypes";
import { useMemo } from "react";

/**
 * Inline SVG area chart for the per-minute page-view timeline. Kept dependency
 * free so it can re-render on every socket push without chart teardown cost.
 */
const TrafficSparkline = ({
  points,
  height = 120,
}: {
  points: TrafficPoint[];
  height?: number;
}) => {
  const { areaPath, linePath, peak, bars } = useMemo(() => {
    const values = points.map((point) => point.views);
    const max = Math.max(...values, 1);
    const width = 100;
    const step = points.length > 1 ? width / (points.length - 1) : width;

    const coords = points.map((point, index) => ({
      x: index * step,
      y: 100 - (point.views / max) * 100,
    }));

    const line = coords
      .map(
        (coord, index) =>
          `${index === 0 ? "M" : "L"}${coord.x.toFixed(2)},${coord.y.toFixed(2)}`
      )
      .join(" ");

    return {
      linePath: line,
      areaPath: coords.length ? `${line} L100,100 L0,100 Z` : "",
      peak: max,
      bars: points.map((point, index) => ({
        ...point,
        x: index * step,
        heightPercent: (point.views / max) * 100,
      })),
    };
  }, [points]);

  if (!points.length) {
    return (
      <div
        className="flex items-center justify-center rounded-lg bg-gray-50 text-xs text-gray-400"
        style={{ height }}
      >
        No traffic data yet
      </div>
    );
  }

  return (
    <div className="relative" style={{ height }}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="size-full overflow-visible"
        role="img"
        aria-label="Page views per minute"
      >
        <defs>
          <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8a1538" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#8a1538" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 50, 100].map((line) => (
          <line
            key={line}
            x1="0"
            x2="100"
            y1={line}
            y2={line}
            stroke="#f3f4f6"
            strokeWidth="0.5"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        <path d={areaPath} fill="url(#trafficFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#8a1538"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />

        {bars.length ? (
          <circle
            cx={bars[bars.length - 1].x}
            cy={100 - bars[bars.length - 1].heightPercent}
            r="2"
            fill="#8a1538"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </svg>

      <span className="absolute top-0 right-0 rounded bg-white/80 px-1 text-[10px] font-medium text-gray-400">
        peak {peak}
      </span>
    </div>
  );
};

export default TrafficSparkline;

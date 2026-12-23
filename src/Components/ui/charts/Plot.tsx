import type { ApexOptions } from "apexcharts";
import { lazy, Suspense } from "react";
import { ChartSkeleton } from "./ChartStates";

// Loaded with the first chart on screen, not with the page around it.
const ReactApexChart = lazy(() => import("react-apexcharts"));

const TOOLTIP =
  "[&_.apexcharts-tooltip]:rounded-lg! [&_.apexcharts-tooltip]:border-0! [&_.apexcharts-tooltip]:bg-surface! [&_.apexcharts-tooltip]:shadow-popover!";

/** The one place that renders ApexCharts. */
export const Plot = ({
  label,
  type,
  series,
  options,
  height,
  className = "",
}: {
  label: string;
  type: "line" | "area" | "bar" | "donut";
  series: ApexOptions["series"];
  options: ApexOptions;
  height: number;
  className?: string;
}) => (
  <figure
    aria-label={label}
    // The drawing keeps its old width for a moment when the window narrows.
    className={`m-0 min-w-0 overflow-x-clip ${TOOLTIP} ${className}`}
    style={{ minHeight: height }}
  >
    <Suspense fallback={<ChartSkeleton height={height} />}>
      <ReactApexChart
        // ApexCharts keeps stale strokes when the type changes in place.
        key={type}
        type={type}
        series={series}
        options={options}
        height={height}
        width="100%"
      />
    </Suspense>
  </figure>
);

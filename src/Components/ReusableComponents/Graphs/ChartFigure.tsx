import type { ApexOptions } from "apexcharts";
import ReactApexChart from "react-apexcharts";

interface Props {
  /** Says what the chart shows; read out in place of the drawing. */
  label: string;
  type: "line" | "bar";
  options: ApexOptions;
  series: { name: string; type?: string; data: number[] }[];
  height: number;
  emptyMessage?: string;
}

/** An ApexCharts drawing with an accessible name and an empty state. */
const ChartFigure = ({
  label,
  type,
  options,
  series,
  height,
  emptyMessage = "No data for this period.",
}: Props) => {
  const hasData = series.some((entry) => entry.data.some((value) => value));

  return (
    <figure aria-label={label} className="m-0 min-w-0">
      {hasData ? (
        <ReactApexChart
          options={options}
          series={series}
          type={type}
          height={height}
        />
      ) : (
        <p
          className="flex items-center justify-center px-4 text-center text-sm text-gray-500"
          style={{ height: Math.min(height, 140) }}
        >
          {emptyMessage}
        </p>
      )}
    </figure>
  );
};

export default ChartFigure;

import { axisChartOptions, STATUS_SERIES_COLORS } from "../Graphs/chartOptions";
import ChartFigure from "../Graphs/ChartFigure";
import { formatAmount, formatCompact, formatTaka } from "./reportFormatters";

export interface TrendSeries {
  name: string;
  data: number[];
}

interface Props {
  /** Accessible name, e.g. "Daily sales by order status". */
  label?: string;
  categories: string[];
  series: TrendSeries[];
  height?: number;
  type?: "area" | "bar";
  /** Formats tooltip values and the y-axis as money when true. */
  isCurrency?: boolean;
}

const ReportTrendChart = ({
  label = "Order value by status",
  categories,
  series,
  height = 360,
  type = "area",
  isCurrency = true,
}: Props) => {
  const isLine = type === "area";
  const options = axisChartOptions({
    categories,
    colors: series.map(({ name }) => STATUS_SERIES_COLORS[name] ?? "#667085"),
    exportable: true,
    zoomable: isLine,
    formatAxis: (value) => `${isCurrency ? "৳" : ""}${formatCompact(value)}`,
    formatValue: isCurrency ? formatTaka : formatAmount,
  });

  return (
    <ChartFigure
      // ApexCharts keeps stale stroke settings when the type changes in place.
      key={type}
      label={label}
      type={isLine ? "line" : "bar"}
      series={series}
      height={height}
      options={{
        ...options,
        stroke: isLine
          ? {
              curve: "straight",
              width: series.map(({ name }) => (name === "Total" ? 2.5 : 1.5)),
              // Dashes keep the lost-order lines apart without colour.
              dashArray: series.map(({ name }) =>
                name === "Cancelled" ? 5 : name === "Returned" ? 2 : 0,
              ),
            }
          : { show: true, width: 1, colors: ["transparent"] },
        plotOptions: { bar: { columnWidth: "70%", borderRadius: 1 } },
      }}
    />
  );
};

export default ReportTrendChart;

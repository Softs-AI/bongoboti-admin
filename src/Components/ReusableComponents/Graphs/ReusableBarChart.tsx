import { formatNumber } from "../ReportsUI/reportFormatters";
import { axisChartOptions } from "./chartOptions";
import ChartFigure from "./ChartFigure";

interface SeriesDataType {
  name: string;
  data: number[];
}

interface Props {
  categories?: string[];
  series: SeriesDataType[];
  chartName: string;
  height: number;
}

/** Ranked horizontal bars, so long category names stay readable. */
const ReusableBarChart = ({ categories, series, chartName, height }: Props) => {
  const names = categories ?? [];
  const order = names
    .map((_, index) => index)
    .sort((a, b) => (series[0]?.data[b] ?? 0) - (series[0]?.data[a] ?? 0));

  const options = axisChartOptions({
    categories: order.map((index) => names[index]),
    horizontal: true,
    exportable: true,
    formatAxis: (value) => (Number.isInteger(value) ? formatNumber(value) : ""),
    formatValue: formatNumber,
  });

  return (
    <ChartFigure
      label={chartName}
      type="bar"
      height={Math.max(height, names.length * 32 + 80)}
      series={series.map((entry) => ({
        ...entry,
        data: order.map((index) => entry.data?.[index] ?? 0),
      }))}
      options={{
        ...options,
        plotOptions: {
          bar: { horizontal: true, barHeight: "55%", borderRadius: 2 },
        },
        dataLabels: {
          enabled: true,
          textAnchor: "start",
          offsetX: 6,
          style: { fontSize: "12px", fontWeight: 500, colors: ["#fff"] },
        },
      }}
    />
  );
};

export default ReusableBarChart;

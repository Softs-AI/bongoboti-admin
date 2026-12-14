import ReactApexChart from "react-apexcharts";
import { CHART_PALETTE, formatAmount, formatCompact } from "./reportFormatters";

export interface TrendSeries {
  name: string;
  data: number[];
}

interface Props {
  categories: string[];
  series: TrendSeries[];
  height?: number;
  type?: "area" | "bar";
  /** Suffixes tooltip values and formats the y-axis as money when true. */
  isCurrency?: boolean;
}

const ReportTrendChart = ({
  categories,
  series,
  height = 380,
  type = "area",
  isCurrency = true,
}: Props) => {
  const options = {
    chart: {
      toolbar: { show: true },
      fontFamily: "inherit",
      zoom: { enabled: type === "area" },
    },
    colors: CHART_PALETTE,
    dataLabels: { enabled: false },
    stroke:
      type === "area"
        ? { curve: "smooth" as const, width: 2.5 }
        : { show: true, width: 2, colors: ["transparent"] },
    fill:
      type === "area"
        ? {
            type: "gradient",
            gradient: {
              shadeIntensity: 1,
              opacityFrom: 0.35,
              opacityTo: 0.02,
              stops: [0, 90, 100],
            },
          }
        : { opacity: 1 },
    plotOptions: {
      bar: { columnWidth: "60%", borderRadius: 3 },
    },
    grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
    xaxis: {
      categories,
      labels: { rotate: -45, rotateAlways: categories.length > 12 },
      tooltip: { enabled: false },
    },
    yaxis: {
      labels: { formatter: (value: number) => formatCompact(value) },
    },
    legend: {
      position: "top" as const,
      horizontalAlign: "right" as const,
      markers: { shape: "circle" as const },
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: (value: number) =>
          isCurrency ? `৳ ${formatAmount(value)}` : formatAmount(value),
      },
    },
  };

  return (
    <ReactApexChart
      options={options}
      series={series}
      type={type}
      height={height}
    />
  );
};

export default ReportTrendChart;

import { BarChart, ChartSeries, LineChart } from "@/Components/ui/charts";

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
}

/** Dashes keep the lost-order lines apart without colour. */
const STATUS_LOOK: Record<string, Partial<ChartSeries>> = {
  Delivered: { tone: "success" },
  "In Progress": { name: "In progress", tone: "info" },
  Pending: { tone: "warning" },
  Cancelled: { tone: "danger", dashed: true },
  Returned: { tone: "neutral", dashed: true },
};

/** Order value over time: the total first, then each status in its colour. */
const ReportTrendChart = ({
  label = "Order value by status",
  categories,
  series,
  height = 340,
  type = "area",
}: Props) => {
  const chart = {
    label,
    categories,
    height,
    series: series.map((entry) => ({ ...entry, ...STATUS_LOOK[entry.name] })),
  };
  return type === "area" ? (
    <LineChart {...chart} />
  ) : (
    <BarChart {...chart} />
  );
};

export default ReportTrendChart;

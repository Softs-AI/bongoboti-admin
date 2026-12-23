import type { ApexOptions } from "apexcharts";

/** Chart palette from DESIGN.md. Hex, because ApexCharts can't read tokens. */
export const CHART_COLORS = {
  current: "#8a1538",
  comparison: "#9ca3af",
  third: "#e0b4c0",
} as const;

/** Colour per order state, for the trend series named after them. */
export const STATUS_SERIES_COLORS: Record<string, string> = {
  Total: CHART_COLORS.current,
  Delivered: "#059669",
  "In Progress": "#2563eb",
  Pending: "#d97706",
  Cancelled: "#dc2626",
  Returned: "#667085",
};

const AXIS_LABEL = { colors: "#667085", fontSize: "12px" };

/** Look shared by every axis chart: hairline grid, 12px labels, no effects. */
export const axisChartOptions = ({
  categories,
  colors = [CHART_COLORS.current, CHART_COLORS.comparison],
  exportable = false,
  zoomable = false,
  horizontal = false,
  tickAmount,
  formatAxis,
  formatValue,
}: {
  categories: string[];
  colors?: string[];
  /** Shows the ApexCharts toolbar (SVG, PNG and CSV download). */
  exportable?: boolean;
  zoomable?: boolean;
  horizontal?: boolean;
  /** Caps the x labels when there are too many categories to print. */
  tickAmount?: number;
  formatAxis: (value: number) => string;
  formatValue: (value: number) => string;
}): ApexOptions => {
  const valueLabels = {
    style: AXIS_LABEL,
    formatter: (value: string | number) => formatAxis(Number(value)),
  };

  return {
    chart: {
      toolbar: { show: exportable },
      zoom: { enabled: zoomable },
      fontFamily: "inherit",
      animations: { enabled: false },
    },
    colors,
    dataLabels: { enabled: false },
    fill: { type: "solid", opacity: 1 },
    grid: {
      borderColor: "#e5e7eb",
      xaxis: { lines: { show: horizontal } },
      yaxis: { lines: { show: !horizontal } },
      padding: { left: 8, right: 8 },
    },
    xaxis: {
      categories,
      tickAmount,
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
      labels: horizontal
        ? (valueLabels as NonNullable<ApexOptions["xaxis"]>["labels"])
        : { style: AXIS_LABEL, rotate: 0, hideOverlappingLabels: true },
    },
    yaxis: {
      labels: horizontal ? { style: AXIS_LABEL, maxWidth: 200 } : valueLabels,
    },
    legend: {
      position: "top",
      horizontalAlign: "left",
      fontSize: "12px",
      labels: { colors: "#374151" },
      markers: { size: 5, strokeWidth: 0, offsetX: -4 },
      itemMargin: { horizontal: 8 },
    },
    states: { active: { filter: { type: "none" } } },
    tooltip: {
      shared: true,
      intersect: false,
      y: { formatter: (value) => formatValue(Number(value ?? 0)) },
    },
  };
};

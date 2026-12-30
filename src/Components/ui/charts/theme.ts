import type { ApexOptions } from "apexcharts";
import { formatCompact, formatNumber, formatTaka } from "./format";
import type { ChartFormat, ChartSeries, SeriesTone } from "./types";

/**
 * ApexCharts can't read CSS variables, so this file repeats the tokens of
 * `App.css` as hex. It is the only place in the app where hex is allowed.
 */
export const CHART_COLORS = [
  "#8a1538", // chart-1
  "#c9869a", // chart-2
  "#a19ba1", // chart-3
  "#52303c", // chart-4
  "#e0b4c0", // chart-5
] as const;

export const COMPARISON_COLOR = CHART_COLORS[2];

export const TONE_COLORS: Record<SeriesTone, string> = {
  success: "#059669",
  warning: "#d97706",
  danger: "#dc2626",
  info: "#2563eb",
  neutral: "#6e686f",
};

const INK = "#6e686f"; // gray-500
const LINE = "#e9e6e9"; // line
const SURFACE = "#ffffff";

const AXIS_LABEL = { colors: INK, fontSize: "12px" };

/** Status and comparison series keep their colour; the rest go in token order. */
export const seriesColors = (series: ChartSeries[]) => {
  // Grey is taken as soon as something is compared.
  const palette = series.some((entry) => entry.comparison)
    ? CHART_COLORS.filter((color) => color !== COMPARISON_COLOR)
    : CHART_COLORS;
  let next = 0;
  return series.map((entry) => {
    if (entry.comparison) return COMPARISON_COLOR;
    if (entry.tone) return TONE_COLORS[entry.tone];
    return palette[next++ % palette.length];
  });
};

export const valueFormatter = (format: ChartFormat) =>
  typeof format === "function"
    ? format
    : format === "taka"
      ? formatTaka
      : formatNumber;

/** Ticks between whole orders mean nothing, so counts skip them. */
const axisFormatter = (format: ChartFormat) => (value: number) => {
  if (format === "taka") return `৳${formatCompact(value)}`;
  return Number.isInteger(value) ? formatCompact(value) : "";
};

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

/** Popover content: a title, then a dot, name and right-aligned figure per row. */
export const tooltipHtml = (
  title: string | undefined,
  rows: { name: string; color: string; value: string }[],
) =>
  `<div class="min-w-40 px-3 py-2.5 text-xs">${
    title
      ? `<p class="mb-1.5 font-medium text-gray-900">${escapeHtml(title)}</p>`
      : ""
  }${rows
    .map(
      ({ name, color, value }) =>
        `<div class="flex items-center gap-2 py-0.5"><span class="size-2 shrink-0 rounded-full" style="background:${color}"></span><span class="text-gray-500">${escapeHtml(
          name,
        )}</span><span class="ml-auto pl-5 font-medium text-gray-900 tabular-nums">${escapeHtml(
          value,
        )}</span></div>`,
    )
    .join("")}</div>`;

/** Long names would run into each other; the tooltip has them in full. */
const shortLabel = (label = "") =>
  label.length > 8 ? `${label.slice(0, 7)}…` : label;

/** Look shared by every axis chart: hairline grid, 12px labels, no effects. */
export const axisOptions = ({
  categories,
  series,
  format,
  tooltipTitle,
}: {
  categories: string[];
  series: ChartSeries[];
  format: ChartFormat;
  tooltipTitle?: (index: number) => string;
}): ApexOptions => {
  const colors = seriesColors(series);
  const formatValue = valueFormatter(format);
  const formatAxis = axisFormatter(format);

  return {
    chart: {
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: "inherit",
      foreColor: INK,
      // Without this the library leaves 15px of nothing under the labels.
      parentHeightOffset: 0,
      animations: { enabled: false },
    },
    colors,
    dataLabels: { enabled: false },
    grid: {
      borderColor: LINE,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      padding: { left: 4, right: 0, top: -8, bottom: -8 },
    },
    xaxis: {
      categories: categories.map(shortLabel),
      // More labels than this collide; the tooltip names every point.
      tickAmount: categories.length > 12 ? 9 : undefined,
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
      crosshairs: { stroke: { color: COMPARISON_COLOR, width: 1, dashArray: 0 } },
      labels: { style: AXIS_LABEL, rotate: 0, hideOverlappingLabels: true },
    },
    yaxis: {
      min: series.some((entry) => entry.data.some((value) => value < 0))
        ? undefined
        : 0,
      forceNiceScale: true,
      labels: {
        style: AXIS_LABEL,
        formatter: (value) => formatAxis(Number(value)),
      },
    },
    legend: {
      show: series.length > 1,
      position: "top",
      horizontalAlign: "left",
      fontSize: "12px",
      labels: { colors: INK },
      markers: { size: 4, strokeWidth: 0, offsetX: -4 },
      itemMargin: { horizontal: 8, vertical: 2 },
    },
    markers: { size: 0, strokeColors: SURFACE, hover: { size: 4 } },
    states: { active: { filter: { type: "none" } } },
    tooltip: {
      shared: true,
      intersect: false,
      custom: ({ dataPointIndex }: { dataPointIndex: number }) =>
        tooltipHtml(
          tooltipTitle?.(dataPointIndex) || categories[dataPointIndex],
          series.map((entry, index) => ({
            name: entry.name,
            color: colors[index],
            value: formatValue(Number(entry.data[dataPointIndex] ?? 0)),
          })),
        ),
    },
    responsive: [
      {
        // Beside the open menu a tablet leaves little more than a phone has.
        breakpoint: 1024,
        options: {
          xaxis: { tickAmount: categories.length > 7 ? 6 : undefined },
        },
      },
      {
        breakpoint: 640,
        options: {
          xaxis:
            // A week to a year is few enough to draw every label, and too many
            // to fit: name every second one.
            categories.length > 5 && categories.length <= 12
              ? {
                  categories: categories.map((label, index) =>
                    index % 2 ? "" : shortLabel(label),
                  ),
                }
              : { tickAmount: categories.length > 5 ? 4 : undefined },
        },
      },
    ],
  };
};

export const donutOptions = (
  slices: { name: string; value: number }[],
  colors: string[],
  formatValue: (value: number) => string,
): ApexOptions => ({
  chart: { fontFamily: "inherit", animations: { enabled: false } },
  labels: slices.map((slice) => slice.name),
  colors,
  dataLabels: { enabled: false },
  legend: { show: false },
  stroke: { width: 2, colors: [SURFACE] },
  plotOptions: { pie: { expandOnClick: false, donut: { size: "72%" } } },
  states: { active: { filter: { type: "none" } } },
  tooltip: {
    custom: ({ seriesIndex }: { seriesIndex: number }) =>
      tooltipHtml(undefined, [
        {
          name: slices[seriesIndex].name,
          color: colors[seriesIndex],
          value: formatValue(slices[seriesIndex].value),
        },
      ]),
  },
});

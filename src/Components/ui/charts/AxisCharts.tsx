import { ChartEmpty } from "./ChartStates";
import { Plot } from "./Plot";
import { axisOptions } from "./theme";
import type { AxisChartProps, ChartSeries } from "./types";

const DASH = 5;

const hasFigures = (series: ChartSeries[]) =>
  series.some((entry) => entry.data.some((value) => value));

const toData = (series: ChartSeries[]) =>
  series.map(({ name, data }) => ({ name, data }));

/** The lead series is the thickest; what it is compared with is dashed. */
const lineStroke = (series: ChartSeries[]) => ({
  curve: "straight" as const,
  width: series.map((entry, index) =>
    index === 0 && !entry.comparison ? 2.5 : 1.5,
  ),
  dashArray: series.map((entry) =>
    entry.comparison || entry.dashed ? DASH : 0,
  ),
});

const LineOrArea = ({
  type,
  label,
  categories,
  series,
  height = 300,
  format = "taka",
  tooltipTitle,
  empty,
}: AxisChartProps & { type: "line" | "area" }) =>
  hasFigures(series) ? (
    <Plot
      label={label}
      type={type}
      height={height}
      series={toData(series)}
      options={{
        ...axisOptions({
          categories,
          series,
          format,
          tooltipTitle,
        }),
        stroke: lineStroke(series),
        fill:
          type === "area"
            ? {
                type: "solid",
                opacity: series.map((entry) => (entry.comparison ? 0 : 0.08)),
              }
            : { type: "solid", opacity: 1 },
      }}
    />
  ) : (
    <ChartEmpty message={empty} />
  );

export const LineChart = (props: AxisChartProps) => (
  <LineOrArea {...props} type="line" />
);

/** For one series, or one against its comparison. More than that: `LineChart`. */
export const AreaChart = (props: AxisChartProps) => (
  <LineOrArea {...props} type="area" />
);

/** Columns side by side; the comparison stands in grey next to its figure. */
export const BarChart = ({
  label,
  categories,
  series,
  height = 300,
  format = "taka",
  tooltipTitle,
  empty,
}: AxisChartProps) => {
  if (!hasFigures(series)) return <ChartEmpty message={empty} />;

  const isGrouped = series.length > 1;

  return (
    <Plot
      label={label}
      type="bar"
      height={height}
      // A zero draws no column instead of a coloured stub.
      series={series.map(({ name, data }) => ({
        name,
        data: data.map((value) => value || null),
      }))}
      options={{
        ...axisOptions({
          categories,
          series,
          format,
          tooltipTitle,
        }),
        fill: { type: "solid", opacity: 1 },
        plotOptions: {
          bar: {
            columnWidth: isGrouped ? "72%" : "55%",
            borderRadius: isGrouped ? 1 : 2,
            borderRadiusApplication: "end",
          },
        },
        stroke: { show: true, width: 1, colors: ["transparent"] },
      }}
    />
  );
};

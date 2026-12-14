import type { ApexOptions } from "apexcharts";
import ReactApexChart from "react-apexcharts";

const PALETTE = [
  "#6366F1",
  "#F59E0B",
  "#10B981",
  "#EC4899",
  "#0EA5E9",
  "#8a1538",
  "#8B5CF6",
  "#F43F5E",
];

/* Soft tinted header per card; full class strings so Tailwind keeps them. */
const ACCENTS = {
  indigo: { header: "bg-indigo-50/80 border-indigo-100", bar: "bg-indigo-500", card: "border-indigo-100" },
  orange: { header: "bg-amber-50/80 border-amber-100", bar: "bg-amber-500", card: "border-amber-100" },
  emerald: { header: "bg-emerald-50/80 border-emerald-100", bar: "bg-emerald-500", card: "border-emerald-100" },
  pink: { header: "bg-pink-50/80 border-pink-100", bar: "bg-pink-500", card: "border-pink-100" },
  neutral: { header: "bg-gray-50 border-gray-100", bar: "bg-gray-400", card: "border-gray-200" },
} as const;

export type DonutAccent = keyof typeof ACCENTS;

/**
 * Titled donut with an inline legend that carries the raw counts, so the card
 * answers both "what share" and "how many" without a tooltip.
 */
const DonutStatCard = ({
  title,
  labels,
  series,
  height = 260,
  accent = "neutral",
}: {
  accent?: DonutAccent;
  title: string;
  labels: string[];
  series: number[];
  height?: number;
}) => {
  const tone = ACCENTS[accent];
  const total = series.reduce((sum, value) => sum + value, 0);

  const options: ApexOptions = {
    chart: {
      type: "donut",
      toolbar: { show: false },
      fontFamily: "inherit",
    },
    labels,
    colors: PALETTE,
    stroke: { width: 2, colors: ["#fff"] },
    dataLabels: {
      enabled: true,
      formatter: (value) => `${Number(value).toFixed(1)}%`,
      style: { fontSize: "11px", fontWeight: 600 },
      dropShadow: { enabled: false },
    },
    plotOptions: {
      pie: {
        donut: {
          size: "62%",
        },
      },
    },
    legend: { show: false },
    tooltip: {
      y: {
        formatter: (value) =>
          `${value} (${total ? ((value / total) * 100).toFixed(1) : 0}%)`,
      },
    },
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md ${tone.card}`}
    >
      <div
        className={`mb-2 flex items-center gap-2.5 border-b px-4 py-3 ${tone.header}`}
      >
        <span className={`h-5 w-1 rounded-full ${tone.bar}`} />
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
        {total ? (
          <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-gray-600 shadow-sm">
            {total} total
          </span>
        ) : null}
      </div>
      <div className="px-4 pb-4">

      {total ? (
        <>
          <ReactApexChart
            options={options}
            series={series}
            type="donut"
            height={height}
          />

          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
            {labels.map((label, index) => (
              <span
                key={label}
                className="flex items-center gap-1.5 rounded-full bg-gray-50 px-2 py-0.5 text-[11px] text-gray-600"
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: PALETTE[index % PALETTE.length] }}
                />
                <span className="capitalize">{label}</span>
                <span className="font-semibold text-gray-800">
                  · {series[index]}
                </span>
              </span>
            ))}
          </div>
        </>
      ) : (
        <div
          className="flex items-center justify-center text-xs text-gray-400 italic"
          style={{ height }}
        >
          No data for this day
        </div>
      )}
      </div>
    </div>
  );
};

export default DonutStatCard;

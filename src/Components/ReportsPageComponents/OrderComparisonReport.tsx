import { getOrdersComparisonReportApi } from "@/services/dashboardServices";
import {
  ComparisonChange,
  ComparisonChangeKey,
  ComparisonPeriodReport,
  OrderComparisonQuery,
} from "@/Types/orderComparisonTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { BiTrendingDown, BiTrendingUp } from "react-icons/bi";
import { FaEquals } from "react-icons/fa6";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

const CURRENT_COLOR = "#2563eb";
const COMPARE_COLOR = "#f59e0b";

type ChartMetric = "amount" | "orders";

// Local date parts on purpose: toISOString() shifts the day backwards for
// anything east of UTC, which would silently pick the wrong date in Dhaka.
const toInputValue = (date: Date) => {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const addDays = (value: string, days: number) => {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toInputValue(date);
};

const daysBetween = (start: string, end: string) => {
  const from = new Date(`${start}T00:00:00`).getTime();
  const to = new Date(`${end}T00:00:00`).getTime();
  return Math.floor((to - from) / 86400000) + 1;
};

const formatAmount = (value?: number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(value ?? 0)
  );

const formatNumber = (value?: number) =>
  new Intl.NumberFormat("en-IN").format(Number(value ?? 0));

const firstDayOfMonth = () => {
  const now = new Date();
  return toInputValue(new Date(now.getFullYear(), now.getMonth(), 1));
};

const ChangeBadge = ({
  change,
  className = "",
}: {
  change?: ComparisonChange;
  className?: string;
}) => {
  if (!change) return null;

  const tone =
    change.direction === "up"
      ? "bg-green-100 text-green-700"
      : change.direction === "down"
        ? "bg-red-100 text-red-600"
        : "bg-gray-100 text-gray-600";

  const Icon =
    change.direction === "up"
      ? BiTrendingUp
      : change.direction === "down"
        ? BiTrendingDown
        : FaEquals;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${tone} ${className}`}
    >
      <Icon size={13} />
      {change.percentage > 0 ? "+" : ""}
      {change.percentage}%
    </span>
  );
};

const PeriodHeading = ({
  period,
  dotColor,
}: {
  period?: ComparisonPeriodReport;
  dotColor: string;
}) => (
  <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
    <span
      className="inline-block h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: dotColor }}
    />
    <span>{period?.label ?? "-"}</span>
    <span className="text-gray-400">· {period?.dayCount ?? 0} days</span>
  </div>
);

const buildDefaultRange = (): OrderComparisonQuery => {
  const currentStart = firstDayOfMonth();
  const currentEnd = toInputValue(new Date());

  return {
    currentStart,
    currentEnd,
    compareStart: addDays(currentStart, -daysBetween(currentStart, currentEnd)),
    compareEnd: addDays(currentStart, -1),
  };
};

const OrderComparisonReport = () => {
  const today = toInputValue(new Date());

  // Edits stay in `draft` until Compare is pressed; only `appliedRange` feeds
  // the query, so picking dates never fires a request on its own.
  const [draft, setDraft] = useState<OrderComparisonQuery>(buildDefaultRange);
  const [appliedRange, setAppliedRange] =
    useState<OrderComparisonQuery>(buildDefaultRange);
  const [metric, setMetric] = useState<ChartMetric>("amount");

  const { currentStart, currentEnd, compareStart, compareEnd } = draft;

  const setRangeField = (field: keyof OrderComparisonQuery, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const isRangeValid =
    !!currentStart &&
    !!currentEnd &&
    !!compareStart &&
    !!compareEnd &&
    currentStart <= currentEnd &&
    compareStart <= compareEnd;

  const hasPendingChanges = (
    Object.keys(draft) as (keyof OrderComparisonQuery)[]
  ).some((field) => draft[field] !== appliedRange[field]);

  const { api, getKey } = getOrdersComparisonReportApi(appliedRange);

  const { data, isLoading, isFetching } = useQuery(getKey(), api, {
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const result = data?.result;

  const runComparison = () => {
    if (!isRangeValid) return;
    setAppliedRange(draft);
  };

  // Aligns the compare range to the block of equal length sitting immediately
  // before the current range, matching the "previous period" shortcut.
  const applyPreviousPeriod = () => {
    if (!currentStart || !currentEnd || currentStart > currentEnd) return;
    const length = daysBetween(currentStart, currentEnd);
    setDraft((previous) => ({
      ...previous,
      compareEnd: addDays(currentStart, -1),
      compareStart: addDays(currentStart, -length),
    }));
  };

  const { series, categories } = useMemo(() => {
    const timeline = result?.timeline ?? [];
    const key = metric === "amount" ? "totalOrderAmount" : "totalOrderCount";

    return {
      categories: timeline.map((point) => point.label),
      series: [
        {
          name: result?.current?.label ?? "Current",
          data: timeline.map((point) => point.current?.[key] ?? 0),
        },
        {
          name: result?.previous?.label ?? "Compare",
          data: timeline.map((point) => point.previous?.[key] ?? 0),
        },
      ],
    };
  }, [result, metric]);

  const chartOptions = useMemo(
    () => ({
      chart: {
        toolbar: { show: true },
        fontFamily: "inherit",
      },
      colors: [CURRENT_COLOR, COMPARE_COLOR],
      plotOptions: {
        bar: { columnWidth: "70%", borderRadius: 3 },
      },
      dataLabels: { enabled: false },
      stroke: { show: true, width: 2, colors: ["transparent"] },
      grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
      xaxis: { categories },
      yaxis: {
        labels: {
          formatter: (value: number) => formatAmount(value),
        },
      },
      legend: {
        position: "bottom" as const,
        markers: { shape: "circle" as const },
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: (value: number) =>
            metric === "amount"
              ? `৳ ${formatAmount(value)}`
              : `${formatNumber(value)} orders`,
        },
        x: {
          formatter: (
            _: number,
            { dataPointIndex }: { dataPointIndex: number }
          ) => {
            const point = result?.timeline?.[dataPointIndex];
            if (!point) return "";
            return `${point.label} — ${point.current?.label ?? "-"} vs ${
              point.previous?.label ?? "-"
            }`;
          },
        },
      },
    }),
    [categories, metric, result]
  );

  const metricRows: {
    label: string;
    key: ComparisonChangeKey;
    type: "amount" | "count";
  }[] = [
    { label: "Total Sales", key: "totalOrderAmount", type: "amount" },
    { label: "Total Orders", key: "totalOrderCount", type: "count" },
    { label: "Delivered Sales", key: "deliveredOrderAmount", type: "amount" },
    { label: "Delivered Orders", key: "deliveredOrderCount", type: "count" },
    { label: "Cancelled Orders", key: "cancelledOrderCount", type: "count" },
    { label: "Average Order Value", key: "averageOrderValue", type: "amount" },
    { label: "Ordered Products", key: "totalOrderedProducts", type: "count" },
    {
      label: "Profit On Delivered",
      key: "totalProfitOnDeliveredProducts",
      type: "amount",
    },
  ];

  const totalAmountChange = result?.change?.totalOrderAmount;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Order Comparison Report</h2>
        <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
          {(["amount", "orders"] as ChartMetric[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMetric(option)}
              className={`rounded-md px-4 py-1 text-sm font-semibold capitalize transition ${
                metric === option
                  ? "bg-white text-blue-600 shadow"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {option === "amount" ? "Sales (৳)" : "Orders"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <p className="mb-2 text-xs font-bold tracking-wide text-blue-600">
            CURRENT PERIOD
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={currentStart}
              max={currentEnd || today}
              onChange={(e) => setRangeField("currentStart", e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            <span className="text-gray-400">-</span>
            <input
              type="date"
              value={currentEnd}
              min={currentStart}
              onChange={(e) => setRangeField("currentEnd", e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={applyPreviousPeriod}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-blue-500 hover:text-blue-600"
        >
          Use previous period
        </button>

        <div>
          <p className="mb-2 text-xs font-bold tracking-wide text-amber-500">
            COMPARE WITH
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={compareStart}
              max={compareEnd}
              onChange={(e) => setRangeField("compareStart", e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
            />
            <span className="text-gray-400">-</span>
            <input
              type="date"
              value={compareEnd}
              min={compareStart}
              onChange={(e) => setRangeField("compareEnd", e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={runComparison}
            disabled={!isRangeValid || isFetching}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isFetching ? "Comparing..." : "Compare"}
          </button>
          {hasPendingChanges && isRangeValid && !isFetching && (
            <span className="text-xs font-semibold text-amber-600">
              Dates changed - press Compare to update
            </span>
          )}
        </div>
      </div>

      {!isRangeValid && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          End date cannot be before start date. Please correct the range.
        </p>
      )}

      {isLoading ? (
        <SpinnerLoader />
      ) : !result ? null : (
        <div className={isFetching ? "opacity-60 transition" : "transition"}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <PeriodHeading period={result.current} dotColor={CURRENT_COLOR} />
              <p className="mt-2 text-3xl font-bold text-blue-600">
                {formatAmount(result.current?.summary?.totalOrderAmount)}
                <span className="ml-1 text-base font-semibold">TK</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-500">
                {formatNumber(result.current?.summary?.totalOrderCount)} orders ·
                AOV {formatAmount(result.current?.summary?.averageOrderValue)} TK
              </p>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <PeriodHeading period={result.previous} dotColor={COMPARE_COLOR} />
              <p className="mt-2 text-3xl font-bold text-amber-500">
                {formatAmount(result.previous?.summary?.totalOrderAmount)}
                <span className="ml-1 text-base font-semibold">TK</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-500">
                {formatNumber(result.previous?.summary?.totalOrderCount)} orders
                · AOV{" "}
                {formatAmount(result.previous?.summary?.averageOrderValue)} TK
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold tracking-wide text-gray-500">
                CHANGE
              </p>
              <div className="mt-2 flex items-center gap-2">
                <ChangeBadge change={totalAmountChange} className="text-sm" />
              </div>
              <p className="mt-2 text-sm font-semibold text-gray-600">
                {(totalAmountChange?.difference ?? 0) >= 0 ? "+" : "-"}
                {formatAmount(Math.abs(totalAmountChange?.difference ?? 0))} TK
                vs compare period
              </p>
              <p className="mt-1 text-xs font-semibold text-gray-500">
                Orders{" "}
                {(result.change?.totalOrderCount?.percentage ?? 0) > 0
                  ? "+"
                  : ""}
                {result.change?.totalOrderCount?.percentage ?? 0}%
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-bold tracking-wide text-gray-500">
                PEAK · {result.current?.label}
              </p>
              <p className="mt-2 text-2xl font-bold">
                {result.peak?.current?.label ?? "-"}
              </p>
              <p className="text-sm font-semibold text-gray-500">
                {result.peak?.current?.date ?? "-"}
              </p>
              <p className="mt-1 text-sm font-semibold text-blue-600">
                {formatAmount(result.peak?.current?.totalOrderAmount)} TK ·{" "}
                {formatNumber(result.peak?.current?.totalOrderCount)} orders
              </p>
              <p className="mt-1 text-xs font-semibold text-amber-500">
                Compare peak: {result.peak?.previous?.label ?? "-"} ·{" "}
                {formatAmount(result.peak?.previous?.totalOrderAmount)} TK
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <ReactApexChart
              options={chartOptions}
              series={series}
              type="bar"
              height={420}
            />
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-bold">Metric</th>
                  <th className="px-4 py-3 text-right font-bold text-blue-600">
                    {result.current?.label}
                  </th>
                  <th className="px-4 py-3 text-right font-bold text-amber-500">
                    {result.previous?.label}
                  </th>
                  <th className="px-4 py-3 text-right font-bold">Difference</th>
                  <th className="px-4 py-3 text-right font-bold">Change</th>
                </tr>
              </thead>
              <tbody>
                {metricRows.map((row) => {
                  const change = result.change?.[row.key];
                  const format =
                    row.type === "amount" ? formatAmount : formatNumber;

                  return (
                    <tr key={row.key} className="border-t border-gray-100">
                      <td className="px-4 py-3 font-semibold text-gray-700">
                        {row.label}
                      </td>
                      <td className="px-4 py-3 text-right font-bold">
                        {format(change?.current)}
                        {row.type === "amount" && " TK"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-600">
                        {format(change?.previous)}
                        {row.type === "amount" && " TK"}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-gray-600">
                        {(change?.difference ?? 0) >= 0 ? "+" : "-"}
                        {format(Math.abs(change?.difference ?? 0))}
                        {row.type === "amount" && " TK"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ChangeBadge change={change} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderComparisonReport;

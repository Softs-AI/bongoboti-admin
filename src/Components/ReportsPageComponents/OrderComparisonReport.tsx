import {
  Button,
  Delta,
  ErrorState,
  PageHeader,
  Panel,
  Segmented,
} from "@/Components/ui";
import { getOrdersComparisonReportApi } from "@/services/dashboardServices";
import {
  ComparisonChange,
  ComparisonChangeKey,
  ComparisonPeriodReport,
  OrderComparisonQuery,
} from "@/Types/orderComparisonTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  axisChartOptions,
  CHART_COLORS,
} from "../ReusableComponents/Graphs/chartOptions";
import ChartFigure from "../ReusableComponents/Graphs/ChartFigure";
import {
  formatCompact,
  formatNumber,
  formatTaka,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import {
  reportControlClass,
  reportRowClass,
  reportTdClass,
  reportThClass,
} from "../ReusableComponents/ReportsUI/reportStyles";
import ReportTabs from "./ReportTabs";

type ChartMetric = "amount" | "orders";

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

const firstDayOfMonth = () => {
  const now = new Date();
  return toInputValue(new Date(now.getFullYear(), now.getMonth(), 1));
};

/** A plain signed difference, e.g. "+৳1,200". */
const formatDifference = (
  change: ComparisonChange | undefined,
  format: (value: number) => string,
) => {
  const difference = change?.difference ?? 0;
  if (!difference) return format(0);
  return `${difference > 0 ? "+" : "−"}${format(Math.abs(difference))}`;
};

const PeriodFigure = ({
  period,
  color,
}: {
  period?: ComparisonPeriodReport;
  color: string;
}) => (
  <div className="min-w-0 bg-surface px-4 py-4">
    <p className="flex items-center gap-1.5 text-xs text-gray-500">
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      <span className="truncate font-medium text-gray-700">
        {period?.label ?? "–"}
      </span>
      <span className="shrink-0">{period?.dayCount ?? 0} days</span>
    </p>
    <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-900 tabular-nums">
      {formatTaka(period?.summary?.totalOrderAmount)}
    </p>
    <p className="mt-0.5 text-xs text-gray-500 tabular-nums">
      {formatNumber(period?.summary?.totalOrderCount)} orders, average{" "}
      {formatTaka(period?.summary?.averageOrderValue)}
    </p>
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

  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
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

  const isAmount = metric === "amount";
  const baseOptions = axisChartOptions({
    categories,
    exportable: true,
    formatAxis: (value) =>
      isAmount
        ? `৳${formatCompact(value)}`
        : Number.isInteger(value)
          ? formatNumber(value)
          : "",
    formatValue: (value) =>
      isAmount ? formatTaka(value) : `${formatNumber(value)} orders`,
  });
  const chartOptions = {
    ...baseOptions,
    plotOptions: { bar: { columnWidth: "65%", borderRadius: 2 } },
    stroke: { show: true, width: 1, colors: ["transparent"] },
    tooltip: {
      ...baseOptions.tooltip,
      x: {
        formatter: (
          _: number,
          { dataPointIndex }: { dataPointIndex: number },
        ) => {
          const point = result?.timeline?.[dataPointIndex];
          if (!point) return "";
          return `${point.label}: ${point.current?.label ?? "–"} vs ${
            point.previous?.label ?? "–"
          }`;
        },
      },
    },
  };

  const metricRows: {
    label: string;
    key: ComparisonChangeKey;
    type: "amount" | "count";
  }[] = [
    { label: "Total sales", key: "totalOrderAmount", type: "amount" },
    { label: "Total orders", key: "totalOrderCount", type: "count" },
    { label: "Delivered sales", key: "deliveredOrderAmount", type: "amount" },
    { label: "Delivered orders", key: "deliveredOrderCount", type: "count" },
    { label: "Cancelled orders", key: "cancelledOrderCount", type: "count" },
    { label: "Average order value", key: "averageOrderValue", type: "amount" },
    { label: "Ordered products", key: "totalOrderedProducts", type: "count" },
    {
      label: "Profit on delivered",
      key: "totalProfitOnDeliveredProducts",
      type: "amount",
    },
  ];

  const totalAmountChange = result?.change?.totalOrderAmount;

  return (
    <div className="space-y-4">
      <PageHeader
        title="Sales reports"
        description="Orders, sales and profit for any period."
      />
      <ReportTabs active="comparison" />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-xs font-medium text-gray-700">
            Current period
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              aria-label="Current period, start"
              value={currentStart}
              max={currentEnd || today}
              onChange={(e) => setRangeField("currentStart", e.target.value)}
              className={reportControlClass}
            />
            <span className="text-sm text-gray-500">to</span>
            <input
              type="date"
              aria-label="Current period, end"
              value={currentEnd}
              min={currentStart}
              onChange={(e) => setRangeField("currentEnd", e.target.value)}
              className={reportControlClass}
            />
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-xs font-medium text-gray-700">
            Compare with
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              aria-label="Compare with, start"
              value={compareStart}
              max={compareEnd}
              onChange={(e) => setRangeField("compareStart", e.target.value)}
              className={reportControlClass}
            />
            <span className="text-sm text-gray-500">to</span>
            <input
              type="date"
              aria-label="Compare with, end"
              value={compareEnd}
              min={compareStart}
              onChange={(e) => setRangeField("compareEnd", e.target.value)}
              className={reportControlClass}
            />
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={applyPreviousPeriod}>Use previous period</Button>
          <Button
            variant="primary"
            onClick={runComparison}
            disabled={!isRangeValid}
            loading={isFetching}
          >
            Compare
          </Button>
          {hasPendingChanges && isRangeValid && !isFetching ? (
            <span role="status" className="text-xs text-amber-800">
              Not applied yet
            </span>
          ) : null}
        </div>
      </div>

      {!isRangeValid ? (
        <p role="alert" className="text-xs text-red-600">
          End date cannot be before start date. Please correct the range.
        </p>
      ) : null}

      {isLoading ? (
        <ReportSkeleton />
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="The comparison could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : !result ? null : (
        <div
          aria-busy={isFetching}
          className={`space-y-4 transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}
        >
          <section
            aria-label="Period totals"
            className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 xl:grid-cols-4"
          >
            <PeriodFigure period={result.current} color={CHART_COLORS.current} />
            <PeriodFigure
              period={result.previous}
              color={CHART_COLORS.comparison}
            />
            <div className="min-w-0 bg-surface px-4 py-4">
              <p className="text-xs font-medium text-gray-500">Sales change</p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold tracking-tight text-gray-900 tabular-nums">
                {formatDifference(totalAmountChange, formatTaka)}
                {totalAmountChange ? (
                  <Delta value={totalAmountChange.percentage} />
                ) : null}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Orders{" "}
                <Delta value={result.change?.totalOrderCount?.percentage ?? 0} />
              </p>
            </div>
            <div className="min-w-0 bg-surface px-4 py-4">
              <p className="text-xs font-medium text-gray-500">Peak</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-900">
                {result.peak?.current?.label ?? "–"}
              </p>
              <p className="mt-0.5 text-xs text-gray-700 tabular-nums">
                {result.peak?.current?.date
                  ? `${result.peak.current.date}, `
                  : ""}
                {formatTaka(result.peak?.current?.totalOrderAmount)} from{" "}
                {formatNumber(result.peak?.current?.totalOrderCount)} orders
              </p>
              <p className="text-xs text-gray-500 tabular-nums">
                Before: {result.peak?.previous?.label ?? "–"},{" "}
                {formatTaka(result.peak?.previous?.totalOrderAmount)}
              </p>
            </div>
          </section>

          <Panel
            title={isAmount ? "Sales side by side" : "Orders side by side"}
            description="Each period lined up from its first day"
            actions={
              <Segmented
                label="Chart figure"
                value={metric}
                onChange={setMetric}
                options={[
                  { value: "amount", label: "Sales" },
                  { value: "orders", label: "Orders" },
                ]}
              />
            }
          >
            <ChartFigure
              label={`${isAmount ? "Sales" : "Orders"}, ${result.current?.label ?? "current period"} against ${result.previous?.label ?? "compare period"}`}
              type="bar"
              options={chartOptions}
              series={series}
              height={360}
            />
          </Panel>

          <Panel title="All figures" flush>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className={reportThClass}>Figure</th>
                    <th className={`${reportThClass} text-right`}>
                      {result.current?.label}
                    </th>
                    <th className={`${reportThClass} text-right`}>
                      {result.previous?.label}
                    </th>
                    <th className={`${reportThClass} text-right`}>
                      Difference
                    </th>
                    <th className={`${reportThClass} text-right`}>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {metricRows.map((row) => {
                    const change = result.change?.[row.key];
                    const format =
                      row.type === "amount" ? formatTaka : formatNumber;

                    return (
                      <tr key={row.key} className={reportRowClass}>
                        <td className={reportTdClass}>{row.label}</td>
                        <td
                          className={`${reportTdClass} text-right font-medium text-gray-900`}
                        >
                          {format(change?.current)}
                        </td>
                        <td className={`${reportTdClass} text-right`}>
                          {format(change?.previous)}
                        </td>
                        <td className={`${reportTdClass} text-right`}>
                          {formatDifference(change, format)}
                        </td>
                        <td className={`${reportTdClass} text-right`}>
                          {change ? (
                            <Delta
                              value={change.percentage}
                              invert={row.key === "cancelledOrderCount"}
                            />
                          ) : (
                            "–"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
};

export default OrderComparisonReport;

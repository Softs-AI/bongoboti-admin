import {
  Button,
  Column,
  DataTable,
  DateRangeField,
  Delta,
  ErrorState,
  PageHeader,
  Panel,
  Segmented,
} from "@/Components/ui";
import { BarChart, ChartDownload } from "@/Components/ui/charts";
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
  formatNumber,
  formatTaka,
  shortenDateLabel,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import ReportTabs from "./ReportTabs";

type ChartMetric = "amount" | "orders";

interface MetricRow {
  label: string;
  key: ComparisonChangeKey;
  type: "amount" | "count";
}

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

const formatOf = (row: MetricRow) =>
  row.type === "amount" ? formatTaka : formatNumber;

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
  marker,
}: {
  period?: ComparisonPeriodReport;
  /** Matches the period's mark in the chart. */
  marker: string;
}) => (
  <div className="min-w-0 bg-surface px-5 py-4">
    <p className="flex items-center gap-1.5 text-xs text-gray-500">
      <span aria-hidden className={`shrink-0 rounded-full ${marker}`} />
      <span className="truncate font-medium text-gray-700">
        {period?.label ?? "–"}
      </span>
      <span className="shrink-0">{period?.dayCount ?? 0} days</span>
    </p>
    <p className="mt-1 text-figure font-semibold text-gray-900 tabular-nums">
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
  // Edits stay in `draft` until Compare is pressed; only `appliedRange` feeds
  // the query, so picking dates never fires a request on its own.
  const [draft, setDraft] = useState<OrderComparisonQuery>(buildDefaultRange);
  const [appliedRange, setAppliedRange] =
    useState<OrderComparisonQuery>(buildDefaultRange);
  const [metric, setMetric] = useState<ChartMetric>("amount");

  const { currentStart, currentEnd, compareStart, compareEnd } = draft;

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
          comparison: true,
        },
      ],
    };
  }, [result, metric]);

  const isAmount = metric === "amount";
  const metricRows: MetricRow[] = [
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

  const columns: Column<MetricRow>[] = [
    { key: "figure", header: "Figure", cell: (row) => row.label },
    {
      key: "current",
      header: result?.current?.label ?? "Current",
      align: "right",
      className: "font-medium text-gray-900!",
      cell: (row) => formatOf(row)(result?.change?.[row.key]?.current),
    },
    {
      key: "previous",
      header: result?.previous?.label ?? "Compare",
      align: "right",
      cell: (row) => formatOf(row)(result?.change?.[row.key]?.previous),
    },
    {
      key: "difference",
      header: "Difference",
      align: "right",
      cell: (row) => formatDifference(result?.change?.[row.key], formatOf(row)),
    },
    {
      key: "change",
      header: "Change",
      align: "right",
      cell: (row) => {
        const change = result?.change?.[row.key];
        return change ? (
          <Delta
            value={change.percentage}
            invert={row.key === "cancelledOrderCount"}
          />
        ) : null;
      },
    },
  ];

  const totalAmountChange = result?.change?.totalOrderAmount;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Sales reports"
        description="Orders, sales and profit for any period"
      />
      <ReportTabs active="comparison" />

      <div className="flex flex-wrap items-end gap-3">
        <DateRangeField
          label="Current period"
          className="w-full sm:w-60"
          value={{ from: currentStart, to: currentEnd }}
          onChange={({ from, to }) =>
            setDraft((previous) => ({
              ...previous,
              currentStart: from,
              currentEnd: to,
            }))
          }
        />
        <DateRangeField
          label="Compare with"
          className="w-full sm:w-60"
          value={{ from: compareStart, to: compareEnd }}
          onChange={({ from, to }) =>
            setDraft((previous) => ({
              ...previous,
              compareStart: from,
              compareEnd: to,
            }))
          }
        />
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

      {isLoading ? (
        <ReportSkeleton />
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message="The comparison could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : !result ? null : (
        <div
          aria-busy={isFetching}
          className={`space-y-5 transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}
        >
          <section
            aria-label="Period totals"
            className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line shadow-panel sm:grid-cols-2 xl:grid-cols-4"
          >
            <PeriodFigure period={result.current} marker="size-2 bg-chart-1" />
            <PeriodFigure
              period={result.previous}
              marker="size-2 bg-chart-3"
            />
            <div className="min-w-0 bg-surface px-5 py-4">
              <p className="text-xs font-medium text-gray-500">Sales change</p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-figure font-semibold text-gray-900 tabular-nums">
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
            <div className="min-w-0 bg-surface px-5 py-4">
              <p className="text-xs font-medium text-gray-500">Peak</p>
              <p className="mt-1 text-figure font-semibold text-gray-900">
                {result.peak?.current?.label ?? "–"}
              </p>
              <p className="mt-0.5 text-xs text-gray-700 tabular-nums">
                {result.peak?.current?.date
                  ? `${shortenDateLabel(result.peak.current.date.slice(0, 10))}, `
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
              <>
                <Segmented
                  label="Chart figure"
                  value={metric}
                  onChange={setMetric}
                  options={[
                    { value: "amount", label: "Sales" },
                    { value: "orders", label: "Orders" },
                  ]}
                />
                <ChartDownload
                  name={isAmount ? "Sales comparison" : "Orders comparison"}
                  column="Day"
                  categories={categories}
                  series={series}
                />
              </>
            }
          >
            <BarChart
              label={`${isAmount ? "Sales" : "Orders"}, ${result.current?.label ?? "current period"} against ${result.previous?.label ?? "compare period"}`}
              categories={categories}
              series={series}
              height={360}
              format={
                isAmount ? "taka" : (value) => `${formatNumber(value)} orders`
              }
              tooltipTitle={(index) => {
                const point = result.timeline?.[index];
                return point
                  ? `${point.label}: ${point.current?.label ?? "–"} vs ${point.previous?.label ?? "–"}`
                  : "";
              }}
            />
          </Panel>

          <Panel title="All figures" flush className="overflow-hidden">
            <DataTable
              bare
              label="All figures"
              rows={metricRows}
              rowKey={(row) => row.key}
              columns={columns}
              minWidth={640}
            />
          </Panel>
        </div>
      )}
    </div>
  );
};

export default OrderComparisonReport;

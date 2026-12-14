import { getCustomOrderSummeryApi } from "@/services/dashboardServices";
import { SevenAndThirtyDaysResult } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { BiTrendingUp } from "react-icons/bi";
import { BsBoxSeam, BsCart3 } from "react-icons/bs";
import { MdOutlineTrendingUp } from "react-icons/md";
import ChartCard from "../ReusableComponents/ReportsUI/ChartCard";
import DailyBreakdownTable from "../ReusableComponents/ReportsUI/DailyBreakdownTable";
import ReportEmptyState from "../ReusableComponents/ReportsUI/ReportEmptyState";
import ReportTrendChart from "../ReusableComponents/ReportsUI/ReportTrendChart";
import {
  formatAmount,
  formatNumber,
  parseInputValue,
  percentOf,
  shortenDateLabel,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import StatCard from "../ReusableComponents/ReportsUI/StatCard";
import SalesSummery from "../ReusableComponents/SellSummeryComponents/SalesSummery";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

interface DateRange {
  startDate: string;
  endDate: string;
}

const buildDefaultRange = (): DateRange => {
  const now = new Date();
  return {
    startDate: toInputValue(new Date(now.getFullYear(), now.getMonth(), 1)),
    endDate: toInputValue(now),
  };
};

const QUICK_RANGES = () => {
  const now = new Date();
  const today = toInputValue(now);
  const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return toInputValue(date);
  };

  return [
    { label: "Last 7 days", range: { startDate: daysAgo(6), endDate: today } },
    { label: "Last 30 days", range: { startDate: daysAgo(29), endDate: today } },
    { label: "Last 90 days", range: { startDate: daysAgo(89), endDate: today } },
    {
      label: "This month",
      range: {
        startDate: toInputValue(
          new Date(now.getFullYear(), now.getMonth(), 1)
        ),
        endDate: today,
      },
    },
    {
      label: "This year",
      range: {
        startDate: toInputValue(new Date(now.getFullYear(), 0, 1)),
        endDate: today,
      },
    },
  ];
};

const CustomOrderSummery = () => {
  // Edits stay in `draft` until Apply is pressed; only `appliedRange` feeds the
  // query, so picking dates never fires a request on its own.
  const [draft, setDraft] = useState<DateRange>(buildDefaultRange);
  const [appliedRange, setAppliedRange] = useState<DateRange>(buildDefaultRange);
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const isRangeValid =
    !!draft.startDate &&
    !!draft.endDate &&
    draft.startDate <= draft.endDate;

  const hasPendingChanges =
    draft.startDate !== appliedRange.startDate ||
    draft.endDate !== appliedRange.endDate;

  const { api, getKey } = getCustomOrderSummeryApi(
    parseInputValue(appliedRange.startDate),
    parseInputValue(appliedRange.endDate)
  );

  const { data, isLoading, isFetching } = useQuery(getKey(), api, {
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const report = useMemo<SevenAndThirtyDaysResult[]>(
    () => data?.result?.report ?? [],
    [data?.result?.report]
  );

  const chart = useMemo(() => {
    const pick = (key: keyof SevenAndThirtyDaysResult) =>
      report.map((day) => Number(day?.[key] ?? 0));

    return {
      categories: report.map((day) => shortenDateLabel(day?.date)),
      series: [
        { name: "Total", data: pick("totalOrderAmount") },
        { name: "Delivered", data: pick("deliveredOrderAmount") },
        { name: "In Progress", data: pick("inProgressOrderAmount") },
        { name: "Cancelled", data: pick("cancelledOrderAmount") },
        { name: "Returned", data: pick("refundedOrderAmount") },
      ],
    };
  }, [report]);

  // The custom endpoint spells this key "summary", unlike the weekly and
  // monthly ones which return "summery".
  const summary = data?.result?.summary;

  const bestDay = useMemo(
    () =>
      report.reduce<SevenAndThirtyDaysResult | undefined>(
        (best, day) =>
          !best || day.totalOrderAmount > best.totalOrderAmount ? day : best,
        undefined
      ),
    [report]
  );

  const activeDays = report.filter((day) => day.totalOrderCount > 0).length;
  const averagePerDay = activeDays
    ? (summary?.totalOrderAmount ?? 0) / activeDays
    : 0;

  const maxDate = toInputValue(new Date());

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Custom Range Summary</h2>
        <p className="mt-0.5 text-sm font-semibold text-gray-500">
          {report.length
            ? `${report.length} days · ${shortenDateLabel(
                report[0]?.date
              )} to ${shortenDateLabel(report[report.length - 1]?.date)}`
            : "Pick a range and press Apply"}
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold tracking-wide text-gray-500">
              START DATE
            </label>
            <input
              type="date"
              value={draft.startDate}
              max={draft.endDate || maxDate}
              onChange={(e) =>
                setDraft((previous) => ({
                  ...previous,
                  startDate: e.target.value,
                }))
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold tracking-wide text-gray-500">
              END DATE
            </label>
            <input
              type="date"
              value={draft.endDate}
              min={draft.startDate}
              max={maxDate}
              onChange={(e) =>
                setDraft((previous) => ({
                  ...previous,
                  endDate: e.target.value,
                }))
              }
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => isRangeValid && setAppliedRange(draft)}
            disabled={!isRangeValid || isFetching}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isFetching ? "Loading..." : "Apply"}
          </button>

          {hasPendingChanges && isRangeValid && !isFetching && (
            <span className="pb-2 text-xs font-semibold text-amber-600">
              Dates changed - press Apply to update
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
          <span className="text-xs font-bold tracking-wide text-gray-400">
            QUICK RANGE
          </span>
          {QUICK_RANGES().map((option) => {
            const isActive =
              draft.startDate === option.range.startDate &&
              draft.endDate === option.range.endDate;

            return (
              <button
                key={option.label}
                type="button"
                onClick={() => setDraft(option.range)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  isActive
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {!isRangeValid && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
            End date cannot be before start date.
          </p>
        )}
      </div>

      {isLoading ? (
        <SpinnerLoader />
      ) : !report.length ? (
        <ReportEmptyState
          title="No orders in this range"
          message="Try a wider date range to see sales activity."
        />
      ) : (
        <div className={isFetching ? "opacity-60 transition" : "transition"}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="TOTAL SALES"
              value={`${formatAmount(summary?.totalOrderAmount)} TK`}
              hint={`${formatNumber(summary?.totalOrderCount)} orders`}
              icon={<BiTrendingUp size={20} />}
              tone="blue"
            />
            <StatCard
              label="DELIVERED"
              value={`${formatAmount(summary?.deliveredOrderAmount)} TK`}
              hint={`${percentOf(
                summary?.deliveredOrderCount,
                summary?.totalOrderCount
              )}% of orders delivered`}
              icon={<BsBoxSeam size={20} />}
              tone="green"
            />
            <StatCard
              label="DAILY AVERAGE"
              value={`${formatAmount(averagePerDay)} TK`}
              hint={`Across ${activeDays} active days`}
              icon={<MdOutlineTrendingUp size={20} />}
              tone="violet"
            />
            <StatCard
              label="BEST DAY"
              value={`${formatAmount(bestDay?.totalOrderAmount)} TK`}
              hint={shortenDateLabel(bestDay?.date)}
              icon={<BsCart3 size={20} />}
              tone="amber"
            />
          </div>

          <div className="mt-3">
            <SalesSummery summery={summary} />
          </div>

          <div className="mt-4">
            <ChartCard
              title="Daily sales trend"
              subtitle="Order value by status across the selected range"
              actions={
                <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
                  {(["area", "bar"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setChartType(option)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${
                        chartType === option
                          ? "bg-white text-blue-600 shadow"
                          : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              }
            >
              <ReportTrendChart
                categories={chart.categories}
                series={chart.series}
                type={chartType}
                height={420}
              />
            </ChartCard>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-4 py-3">
              <p className="font-bold text-gray-800">Day by day breakdown</p>
            </div>
            <DailyBreakdownTable report={report} />
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomOrderSummery;

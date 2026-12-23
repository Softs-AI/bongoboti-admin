import { ErrorState } from "@/Components/ui";
import { getCustomOrderSummeryApi } from "@/services/dashboardServices";
import { SevenAndThirtyDaysResult } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import DailyBreakdownTable from "../ReusableComponents/ReportsUI/DailyBreakdownTable";
import DateRangeBar from "../ReusableComponents/ReportsUI/DateRangeBar";
import ReportEmptyState from "../ReusableComponents/ReportsUI/ReportEmptyState";
import {
  parseInputValue,
  shortenDateLabel,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import PeriodReportBody from "./PeriodReportBody";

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

  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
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

  return (
    <div className="space-y-4">
      <ReportSectionHeader
        title="Custom range"
        description={
          report.length
            ? `${report.length} days, ${shortenDateLabel(
                report[0]?.date,
              )} to ${shortenDateLabel(report[report.length - 1]?.date)}`
            : "Pick a range and press Apply"
        }
      />

      <DateRangeBar
        range={draft}
        onChange={setDraft}
        quickRanges={QUICK_RANGES()}
        onApply={() => isRangeValid && setAppliedRange(draft)}
        hasPendingChanges={hasPendingChanges}
        isFetching={isFetching}
      />

      {isLoading ? (
        <ReportSkeleton />
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="This range could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : !report.length ? (
        <ReportEmptyState
          title="No orders in this range"
          message="Try a wider date range to see sales activity."
        />
      ) : (
        <PeriodReportBody
          totals={summary}
          summery={summary}
          average={{
            label: "Daily average",
            amount: averagePerDay,
            hint: `Across ${activeDays} active days`,
          }}
          best={{
            label: "Best day",
            amount: bestDay?.totalOrderAmount,
            hint: shortenDateLabel(bestDay?.date),
          }}
          chart={chart}
          chartTitle="Daily sales trend"
          chartDescription="Order value by status, selected range"
          chartType={chartType}
          onChartTypeChange={setChartType}
          tableTitle="Day by day"
          table={<DailyBreakdownTable report={report} />}
          isFetching={isFetching}
        />
      )}
    </div>
  );
};

export default CustomOrderSummery;

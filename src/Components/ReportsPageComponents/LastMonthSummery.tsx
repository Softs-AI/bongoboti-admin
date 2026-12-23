import { ErrorState } from "@/Components/ui";
import { getThirtyDaysOrderSummeryApi } from "@/services/dashboardServices";
import { SevenAndThirtyDaysResult } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import DailyBreakdownTable from "../ReusableComponents/ReportsUI/DailyBreakdownTable";
import ReportEmptyState from "../ReusableComponents/ReportsUI/ReportEmptyState";
import {
  availableYears,
  shortenDateLabel,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import { reportControlClass } from "../ReusableComponents/ReportsUI/reportStyles";
import { Months } from "../utils/filterOptionData";
import PeriodReportBody from "./PeriodReportBody";

const LastMonthSummery = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const { api, getKey } = getThirtyDaysOrderSummeryApi({
    month: selectedMonth,
    year: selectedYear,
  });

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

  const summery = data?.result?.summery;

  const bestDay = useMemo(
    () =>
      report.reduce<SevenAndThirtyDaysResult | undefined>(
        (best, day) =>
          !best || day.totalOrderAmount > best.totalOrderAmount ? day : best,
        undefined
      ),
    [report]
  );

  // Only days that have already happened should drag the average down.
  const activeDays = report.filter((day) => day.totalOrderCount > 0).length;
  const averagePerDay = activeDays
    ? (summery?.totalOrderAmount ?? 0) / activeDays
    : 0;

  const monthLabel =
    Months.find((month) => month.value === selectedMonth)?.label ?? "";

  return (
    <div className="space-y-4">
      <ReportSectionHeader
        title={`${monthLabel} ${selectedYear}`}
        actions={
          <>
            <select
              aria-label="Month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className={reportControlClass}
            >
              {Months.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className={reportControlClass}
            >
              {availableYears().map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </>
        }
      />

      {isLoading ? (
        <ReportSkeleton />
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="This month could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : !report.length ? (
        <ReportEmptyState
          title="No data for this month"
          message="Pick another month or year to see its sales."
        />
      ) : (
        <PeriodReportBody
          totals={summery}
          summery={summery}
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
          chartDescription={`Order value by status, ${monthLabel} ${selectedYear}`}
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

export default LastMonthSummery;

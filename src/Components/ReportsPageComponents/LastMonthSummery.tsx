import { ErrorState, Panel, SelectField } from "@/Components/ui";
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
import { REPORT_QUERY } from "../ReusableComponents/ReportsUI/reportQuery";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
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

  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, REPORT_QUERY);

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
    <div className="space-y-5">
      <ReportSectionHeader
        title={`${monthLabel} ${selectedYear}`}
        actions={
          <>
            <SelectField
              aria-label="Month"
              className="w-36"
              value={String(selectedMonth)}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              options={Months.map(({ value, label }) => ({
                value: String(value),
                label,
              }))}
            />
            <SelectField
              aria-label="Year"
              className="w-24"
              value={String(selectedYear)}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              options={availableYears().map((year) => ({
                value: String(year),
                label: String(year),
              }))}
            />
          </>
        }
      />

      {isLoading ? (
        <ReportSkeleton figures={5} />
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message="This month could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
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

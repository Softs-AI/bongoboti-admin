import { Badge, ErrorState } from "@/Components/ui";
import { getYearlyOrderSummeryApi } from "@/services/dashboardServices";
import { MonthlySummery } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import ReportEmptyState from "../ReusableComponents/ReportsUI/ReportEmptyState";
import {
  availableYears,
  formatNumber,
  formatTaka,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import {
  reportControlClass,
  reportRowClass,
  reportTdClass,
  reportThClass,
} from "../ReusableComponents/ReportsUI/reportStyles";
import PeriodReportBody from "./PeriodReportBody";

const LastYearSummery = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [chartType, setChartType] = useState<"area" | "bar">("bar");

  const { api, getKey } = getYearlyOrderSummeryApi({ year: selectedYear });
  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const months = useMemo<MonthlySummery[]>(
    () => data?.results ?? [],
    [data?.results]
  );

  const chart = useMemo(() => {
    const pick = (key: keyof MonthlySummery) =>
      months.map((month) => Number(month?.[key] ?? 0));

    return {
      categories: months.map((month) => month?.month?.slice(0, 3)),
      series: [
        { name: "Total", data: pick("totalOrderAmount") },
        { name: "Delivered", data: pick("deliveredOrderAmount") },
        { name: "In Progress", data: pick("inProgressOrderAmount") },
        { name: "Cancelled", data: pick("cancelledOrderAmount") },
        { name: "Returned", data: pick("refundedOrderAmount") },
      ],
    };
  }, [months]);

  // The yearly endpoint returns months only, so the year totals are rolled up
  // here rather than asking the API for a second aggregate.
  const totals = useMemo(
    () =>
      months.reduce(
        (acc, month) => ({
          totalOrderCount: acc.totalOrderCount + (month.totalOrderCount ?? 0),
          totalOrderAmount: acc.totalOrderAmount + (month.totalOrderAmount ?? 0),
          deliveredOrderCount:
            acc.deliveredOrderCount + (month.deliveredOrderCount ?? 0),
          deliveredOrderAmount:
            acc.deliveredOrderAmount + (month.deliveredOrderAmount ?? 0),
          totalDeliveredProducts:
            acc.totalDeliveredProducts + (month.totalDeliveredProducts ?? 0),
          totalProfitOnDeliveredProducts:
            acc.totalProfitOnDeliveredProducts +
            (month.totalProfitOnDeliveredProducts ?? 0),
        }),
        {
          totalOrderCount: 0,
          totalOrderAmount: 0,
          deliveredOrderCount: 0,
          deliveredOrderAmount: 0,
          totalDeliveredProducts: 0,
          totalProfitOnDeliveredProducts: 0,
        }
      ),
    [months]
  );

  const bestMonth = useMemo(
    () =>
      months.reduce<MonthlySummery | undefined>(
        (best, month) =>
          !best || month.totalOrderAmount > best.totalOrderAmount
            ? month
            : best,
        undefined
      ),
    [months]
  );

  const activeMonths = months.filter((month) => month.totalOrderCount > 0);
  const averagePerMonth = activeMonths.length
    ? totals.totalOrderAmount / activeMonths.length
    : 0;

  const hasData = months.some((month) => month.totalOrderCount > 0);

  const monthTable = (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className={reportThClass}>Month</th>
            {["Orders", "Total", "Delivered", "Cancelled", "Units", "Profit"].map(
              (heading) => (
                <th key={heading} className={`${reportThClass} text-right`}>
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {months.map((month) => (
            <tr key={month.month} className={reportRowClass}>
              <td className={reportTdClass}>
                <span className="mr-2">{month.month}</span>
                {bestMonth &&
                month.month === bestMonth.month &&
                totals.totalOrderAmount > 0 ? (
                  <Badge tone="brand">Best</Badge>
                ) : null}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatNumber(month.totalOrderCount)}
              </td>
              <td
                className={`${reportTdClass} text-right font-medium text-gray-900`}
              >
                {formatTaka(month.totalOrderAmount)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatTaka(month.deliveredOrderAmount)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatTaka(month.cancelledOrderAmount)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatNumber(month.totalDeliveredProducts)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatTaka(month.totalProfitOnDeliveredProducts)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-4">
      <ReportSectionHeader
        title={`${selectedYear}, month by month`}
        actions={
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
        }
      />

      {isLoading ? (
        <ReportSkeleton />
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="This year could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : !hasData ? (
        <ReportEmptyState
          title={`No sales recorded in ${selectedYear}`}
          message="Choose another year to see its monthly breakdown."
        />
      ) : (
        <PeriodReportBody
          totals={totals}
          average={{
            label: "Monthly average",
            amount: averagePerMonth,
            hint: `Across ${activeMonths.length} active months`,
          }}
          best={{
            label: "Best month",
            amount: bestMonth?.totalOrderAmount,
            hint: bestMonth?.month,
          }}
          chart={chart}
          chartTitle="Monthly sales trend"
          chartDescription={`Order value by status, ${selectedYear}`}
          chartType={chartType}
          onChartTypeChange={setChartType}
          tableTitle="Month by month"
          table={monthTable}
          isFetching={isFetching}
        />
      )}
    </div>
  );
};

export default LastYearSummery;

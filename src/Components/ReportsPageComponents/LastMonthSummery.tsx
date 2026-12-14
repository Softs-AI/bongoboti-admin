import { getThirtyDaysOrderSummeryApi } from "@/services/dashboardServices";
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
  availableYears,
  formatAmount,
  formatNumber,
  percentOf,
  shortenDateLabel,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import StatCard from "../ReusableComponents/ReportsUI/StatCard";
import SalesSummery from "../ReusableComponents/SellSummeryComponents/SalesSummery";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { Months } from "../utils/filterOptionData";

const LastMonthSummery = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  const { api, getKey } = getThirtyDaysOrderSummeryApi({
    month: selectedMonth,
    year: selectedYear,
  });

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

  const selectClassName =
    "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold focus:border-blue-500 focus:outline-none";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Monthly Summary</h2>
          <p className="mt-0.5 text-sm font-semibold text-gray-500">
            {monthLabel} {selectedYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className={selectClassName}
          >
            {Months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className={selectClassName}
          >
            {availableYears().map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <SpinnerLoader />
      ) : !report.length ? (
        <ReportEmptyState
          title="No data for this month"
          message="Pick another month or year to see its sales."
        />
      ) : (
        <div className={isFetching ? "opacity-60 transition" : "transition"}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="TOTAL SALES"
              value={`${formatAmount(summery?.totalOrderAmount)} TK`}
              hint={`${formatNumber(summery?.totalOrderCount)} orders`}
              icon={<BiTrendingUp size={20} />}
              tone="blue"
            />
            <StatCard
              label="DELIVERED"
              value={`${formatAmount(summery?.deliveredOrderAmount)} TK`}
              hint={`${percentOf(
                summery?.deliveredOrderCount,
                summery?.totalOrderCount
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
            <SalesSummery summery={summery} />
          </div>

          <div className="mt-4">
            <ChartCard
              title="Daily sales trend"
              subtitle={`Order value by status across ${monthLabel} ${selectedYear}`}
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

export default LastMonthSummery;

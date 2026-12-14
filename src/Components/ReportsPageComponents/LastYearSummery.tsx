import { getYearlyOrderSummeryApi } from "@/services/dashboardServices";
import { MonthlySummery } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { BiTrendingUp } from "react-icons/bi";
import { BsBoxSeam, BsCart3 } from "react-icons/bs";
import { MdOutlineTrendingUp } from "react-icons/md";
import ChartCard from "../ReusableComponents/ReportsUI/ChartCard";
import ReportEmptyState from "../ReusableComponents/ReportsUI/ReportEmptyState";
import ReportTrendChart from "../ReusableComponents/ReportsUI/ReportTrendChart";
import {
  availableYears,
  formatAmount,
  formatNumber,
  percentOf,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import StatCard from "../ReusableComponents/ReportsUI/StatCard";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

const LastYearSummery = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [chartType, setChartType] = useState<"area" | "bar">("bar");

  const { api, getKey } = getYearlyOrderSummeryApi({ year: selectedYear });
  const { data, isLoading, isFetching } = useQuery(getKey(), api, {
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
      categories: months.map((month) => month?.month),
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Yearly Summary</h2>
          <p className="mt-0.5 text-sm font-semibold text-gray-500">
            Month by month performance for {selectedYear}
          </p>
        </div>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold focus:border-blue-500 focus:outline-none"
        >
          {availableYears().map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <SpinnerLoader />
      ) : !hasData ? (
        <ReportEmptyState
          title={`No sales recorded in ${selectedYear}`}
          message="Choose another year to see its monthly breakdown."
        />
      ) : (
        <div className={isFetching ? "opacity-60 transition" : "transition"}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="TOTAL SALES"
              value={`${formatAmount(totals.totalOrderAmount)} TK`}
              hint={`${formatNumber(totals.totalOrderCount)} orders`}
              icon={<BiTrendingUp size={20} />}
              tone="blue"
            />
            <StatCard
              label="DELIVERED"
              value={`${formatAmount(totals.deliveredOrderAmount)} TK`}
              hint={`${percentOf(
                totals.deliveredOrderCount,
                totals.totalOrderCount
              )}% of orders delivered`}
              icon={<BsBoxSeam size={20} />}
              tone="green"
            />
            <StatCard
              label="MONTHLY AVERAGE"
              value={`${formatAmount(averagePerMonth)} TK`}
              hint={`Across ${activeMonths.length} active months`}
              icon={<MdOutlineTrendingUp size={20} />}
              tone="violet"
            />
            <StatCard
              label="BEST MONTH"
              value={`${formatAmount(bestMonth?.totalOrderAmount)} TK`}
              hint={bestMonth?.month}
              icon={<BsCart3 size={20} />}
              tone="amber"
            />
          </div>

          <div className="mt-4">
            <ChartCard
              title="Monthly sales trend"
              subtitle={`Order value by status across ${selectedYear}`}
              actions={
                <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
                  {(["bar", "area"] as const).map((option) => (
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
              <p className="font-bold text-gray-800">Month by month breakdown</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-2.5 font-bold">Month</th>
                    <th className="px-4 py-2.5 text-right font-bold">Orders</th>
                    <th className="px-4 py-2.5 text-right font-bold">Total</th>
                    <th className="px-4 py-2.5 text-right font-bold">
                      Delivered
                    </th>
                    <th className="px-4 py-2.5 text-right font-bold">
                      Cancelled
                    </th>
                    <th className="px-4 py-2.5 text-right font-bold">Units</th>
                    <th className="px-4 py-2.5 text-right font-bold">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {months.map((month) => {
                    const isBest =
                      !!bestMonth &&
                      month.month === bestMonth.month &&
                      totals.totalOrderAmount > 0;

                    return (
                      <tr
                        key={month.month}
                        className={`border-t border-gray-50 transition hover:bg-blue-50/40 ${
                          isBest ? "bg-blue-50/60" : ""
                        }`}
                      >
                        <td className="px-4 py-2.5 font-semibold text-gray-700">
                          <div className="flex items-center gap-2">
                            <span>{month.month}</span>
                            {isBest && (
                              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                                BEST
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-gray-800">
                          {formatNumber(month.totalOrderCount)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-blue-600">
                          {formatAmount(month.totalOrderAmount)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-green-600">
                          {formatAmount(month.deliveredOrderAmount)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-red-500">
                          {formatAmount(month.cancelledOrderAmount)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-gray-600">
                          {formatNumber(month.totalDeliveredProducts)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-violet-600">
                          {formatAmount(month.totalProfitOnDeliveredProducts)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LastYearSummery;

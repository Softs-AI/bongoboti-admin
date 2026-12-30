import { Badge, Column, DataTable, ErrorState, Panel, SelectField } from "@/Components/ui";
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
import { REPORT_QUERY } from "../ReusableComponents/ReportsUI/reportQuery";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import PeriodReportBody from "./PeriodReportBody";

const LastYearSummery = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [chartType, setChartType] = useState<"area" | "bar">("bar");

  const { api, getKey } = getYearlyOrderSummeryApi({ year: selectedYear });
  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, REPORT_QUERY);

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

  const figure = (
    key: Exclude<keyof MonthlySummery, "month">,
    header: string,
    format: (value?: number) => string,
    className?: string,
  ): Column<MonthlySummery> => ({
    key,
    header,
    align: "right",
    sortable: true,
    sortValue: (month) => Number(month[key] ?? 0),
    className,
    cell: (month) => format(Number(month[key] ?? 0)),
  });

  const columns: Column<MonthlySummery>[] = [
    {
      key: "month",
      header: "Month",
      sortable: true,
      sortValue: (month) => months.indexOf(month),
      sticky: "left",
      cell: (month) => (
        <span className="flex items-center gap-2 whitespace-nowrap text-gray-900">
          {month.month}
          {bestMonth &&
          month.month === bestMonth.month &&
          totals.totalOrderAmount > 0 ? (
            <Badge tone="brand">Best</Badge>
          ) : null}
        </span>
      ),
    },
    figure("totalOrderCount", "Orders", formatNumber),
    figure(
      "totalOrderAmount",
      "Total",
      formatTaka,
      "font-medium text-gray-900!",
    ),
    figure("deliveredOrderAmount", "Delivered", formatTaka),
    figure("cancelledOrderAmount", "Cancelled", formatTaka),
    figure("totalDeliveredProducts", "Units", formatNumber),
    figure("totalProfitOnDeliveredProducts", "Profit", formatTaka),
  ];

  return (
    <div className="space-y-5">
      <ReportSectionHeader
        title={`${selectedYear}, month by month`}
        actions={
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
        }
      />

      {isLoading ? (
        <ReportSkeleton figures={5} />
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message="This year could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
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
          table={
            <DataTable
              bare
              label="Month by month"
              cards={false}
              rows={months}
              rowKey={(month) => month.month}
              columns={columns}
              minWidth={820}
              density="compact"
            />
          }
          isFetching={isFetching}
        />
      )}
    </div>
  );
};

export default LastYearSummery;

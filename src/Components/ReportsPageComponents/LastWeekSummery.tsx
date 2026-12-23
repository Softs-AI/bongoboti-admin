import { Button, ErrorState, Panel } from "@/Components/ui";
import { ChartSkeleton } from "@/Components/ui/charts";
import { getSevenDaysOrderSummeryApi } from "@/services/dashboardServices";
import { SevenAndThirtyDaysResult } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { FiRefreshCw } from "react-icons/fi";
import DailyBreakdownTable from "../ReusableComponents/ReportsUI/DailyBreakdownTable";
import ReportEmptyState from "../ReusableComponents/ReportsUI/ReportEmptyState";
import {
  formatNumber,
  formatTaka,
  percentOf,
  shortenDateLabel,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import ReportTrendChart from "../ReusableComponents/ReportsUI/ReportTrendChart";
import PeriodReportBody from "./PeriodReportBody";

const LastWeekSummery = ({ viewFrom }: { viewFrom: string }) => {
  const isDashboard = viewFrom === "dashboard";
  const { api, getKey } = getSevenDaysOrderSummeryApi();
  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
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
        { name: "Pending", data: pick("pendingOrderAmount") },
        { name: "Cancelled", data: pick("cancelledOrderAmount") },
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

  const averagePerDay = report.length
    ? (summery?.totalOrderAmount ?? 0) / report.length
    : 0;

  const refreshButton = (
    <Button
      size={isDashboard ? "sm" : "md"}
      icon={<FiRefreshCw aria-hidden />}
      loading={isFetching}
      onClick={() => refetch()}
    >
      Refresh
    </Button>
  );

  if (isDashboard) {
    return (
      <Panel
        title="Last seven days"
        description={
          report.length
            ? `${formatTaka(summery?.totalOrderAmount)} from ${formatNumber(
                summery?.totalOrderCount,
              )} orders, ${percentOf(
                summery?.deliveredOrderCount,
                summery?.totalOrderCount,
              )}% delivered`
            : "Order value by status, ending today"
        }
        actions={refreshButton}
      >
        {isError ? (
          <ErrorState
            message="The last seven days could not be loaded."
            onRetry={() => refetch()}
          />
        ) : isLoading ? (
          <ChartSkeleton height={300} />
        ) : (
          <div className={isFetching ? "opacity-60" : ""}>
            <ReportTrendChart
              label="Daily order value by status, last seven days"
              categories={chart.categories}
              series={chart.series}
              height={300}
            />
          </div>
        )}
      </Panel>
    );
  }

  return (
    <div className="space-y-5">
      <ReportSectionHeader
        title="Last seven days"
        description="Rolling window ending today"
        actions={refreshButton}
      />

      {isLoading ? (
        <ReportSkeleton figures={5} />
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message="The last seven days could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : !report.length ? (
        <ReportEmptyState
          title="No data for the last seven days"
          message="Orders will appear here as soon as they come in."
        />
      ) : (
        <PeriodReportBody
          totals={summery}
          summery={summery}
          average={{
            label: "Daily average",
            amount: averagePerDay,
            hint: `Across ${report.length} days`,
          }}
          best={{
            label: "Best day",
            amount: bestDay?.totalOrderAmount,
            hint: shortenDateLabel(bestDay?.date),
          }}
          chart={chart}
          chartTitle="Daily sales trend"
          chartDescription="Order value by status, last seven days"
          tableTitle="Day by day"
          table={<DailyBreakdownTable report={report} />}
          isFetching={isFetching}
        />
      )}
    </div>
  );
};

export default LastWeekSummery;

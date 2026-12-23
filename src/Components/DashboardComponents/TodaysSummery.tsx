import {
  buttonClass,
  DateField,
  ErrorState,
  IconButton,
  PageHeader,
  Panel,
} from "@/Components/ui";
import { ChartSkeleton, Kpi } from "@/Components/ui/charts";
import { ROUTES } from "@/Routes";
import { getAdminOrdersListApi } from "@/services/adminOrdersServices";
import { getTodaysOrderSummeryApi } from "@/services/dashboardServices";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  formatDayLabel,
  formatTaka,
  parseInputValue,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import SalesSummeryGraphs from "../ReusableComponents/SellSummeryComponents/SalesSummeryGraphs";
import TodaysSaleSummery from "../ReusableComponents/SellSummeryComponents/TodaysSaleSummery";
import AccountsPanel from "./AccountsPanel";
import HourlySalesBreakdown from "./HourlySalesBreakdown";
import NeedsAttention from "./NeedsAttention";
import RecentOrdersTable from "./RecentOrdersTable";

const RECENT_ORDERS_LIMIT = 10;

const shiftDay = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

/** One day in full: the dashboard, and the Daily tab of the sales reports. */
const TodaysSummery = ({
  hideSummery,
  showSmsPanelBalance: isDashboard = false,
}: {
  hideSummery: boolean;
  /** Set on the dashboard; adds open work, payments and SMS balance. */
  showSmsPanelBalance?: boolean;
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { api, getKey } = getTodaysOrderSummeryApi(new Date(selectedDate));
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  // The newest orders store-wide, independent of the selected summary date.
  const { api: recentOrdersApi, getKey: recentOrdersKey } =
    getAdminOrdersListApi({
      phoneNumber: "",
      orderId: "",
      name: "",
      size: RECENT_ORDERS_LIMIT,
      page: 1,
    });
  const recentOrders = useQuery(recentOrdersKey(), recentOrdersApi, {
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    refetch();
  }, [selectedDate, refetch]);

  const selectedDay = data?.result?.selectedDate;
  const previousDay = data?.result?.previousDate;

  // Dhaka is up to six hours ahead of the browser of someone travelling.
  const maxDate = new Date();
  maxDate.setHours(maxDate.getHours() + 6);
  const maxDay = toInputValue(maxDate);

  const dateControl = (
    <div className="flex items-center gap-1">
      <IconButton
        size="md"
        label="Previous day"
        onClick={() => setSelectedDate(shiftDay(selectedDate, -1))}
      >
        <FiChevronLeft className="size-4" />
      </IconButton>
      <DateField
        aria-label="Day"
        align="end"
        className="w-40"
        value={toInputValue(selectedDate)}
        max={maxDay}
        onChange={(value) => {
          if (value) setSelectedDate(parseInputValue(value));
        }}
      />
      <IconButton
        size="md"
        label="Next day"
        onClick={() => setSelectedDate(shiftDay(selectedDate, 1))}
        disabled={toInputValue(selectedDate) >= maxDay}
      >
        <FiChevronRight className="size-4" />
      </IconButton>
    </div>
  );

  const dayDescription = selectedDay?.date
    ? `${formatDayLabel(selectedDay.date, true)}${
        previousDay?.date
          ? `, compared with ${formatDayLabel(previousDay.date)}`
          : ""
      }`
    : isError
      ? "Could not load this day"
      : "Loading the day";

  // Two empty days need no chart; the summary already says so.
  const hasOrders = Boolean(
    selectedDay?.metrics?.totalOrderCount ||
      previousDay?.metrics?.totalOrderCount,
  );
  const showHours = isLoading || (!isError && hasOrders);

  const daySummary = (
    <TodaysSaleSummery
      summery={selectedDay?.metrics}
      totalOrderedProducts={selectedDay?.totalOrderedProducts}
      estimatedProfit={selectedDay?.estimatedProfit}
      previousData={previousDay}
      extra={
        isDashboard ? undefined : (
          <Kpi
            label="Received by bKash"
            to={ROUTES.ORDERS.PAYMENTS({ status: "Success" })}
            value={formatTaka(selectedDay?.totalPaymentReceived)}
            change={{
              current: selectedDay?.totalPaymentReceived,
              previous: previousDay?.totalPaymentReceived,
              format: formatTaka,
              versus: `vs ${formatDayLabel(previousDay?.date)}`,
            }}
          />
        )
      }
    />
  );
  const hourly = data?.result ? (
    <HourlySalesBreakdown dailyOrderSummeryData={data.result} />
  ) : null;

  return (
    <div className="space-y-5">
      {isDashboard ? (
        <PageHeader
          title="Dashboard"
          description={dayDescription}
          actions={dateControl}
        />
      ) : (
        <ReportSectionHeader
          title="Daily report"
          description={dayDescription}
          actions={dateControl}
        />
      )}

      {isLoading ? (
        <ReportSkeleton chart={!isDashboard} />
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message="This day's figures could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : (
        daySummary
      )}

      {isDashboard ? (
        // Open work has its own requests, so it stays while a day loads or
        // fails. It follows the headline on a phone, and sits beside the hours
        // on a desktop when there are hours to show.
        <div
          className={`grid grid-cols-1 gap-5 ${
            showHours ? "xl:grid-cols-[minmax(0,1fr)_20rem]" : ""
          }`}
        >
          <div
            className={`grid gap-5 md:grid-cols-2 ${
              showHours ? "xl:order-last xl:grid-cols-1 xl:grid-rows-[auto_1fr]" : ""
            }`}
          >
            <NeedsAttention />
            <AccountsPanel
              selectedDay={selectedDay}
              previousDay={previousDay}
              isLoading={isLoading}
            />
          </div>
          {!showHours ? null : isLoading ? (
            <Panel title="Hour by hour">
              <ChartSkeleton height={340} />
            </Panel>
          ) : (
            hourly
          )}
        </div>
      ) : isLoading ? null : (
        hourly
      )}

      {selectedDay?.summery?.brands?.length ? (
        <SalesSummeryGraphs
          hideGraph={hideSummery}
          data={selectedDay.summery}
          customerTypes={selectedDay.customerAnalytics}
        />
      ) : null}

      <Panel
        title="Recent orders"
        description={`Last ${RECENT_ORDERS_LIMIT}, newest first, from every channel`}
        actions={
          <Link
            to={ROUTES.ORDERS.HOME}
            className={buttonClass("secondary", "sm")}
          >
            View all orders
          </Link>
        }
        flush
        className="overflow-hidden"
      >
        <RecentOrdersTable
          orders={recentOrders.data?.results ?? []}
          loading={recentOrders.isLoading}
          error={recentOrders.isError}
          onRetry={() => recentOrders.refetch()}
        />
      </Panel>
    </div>
  );
};

export default TodaysSummery;

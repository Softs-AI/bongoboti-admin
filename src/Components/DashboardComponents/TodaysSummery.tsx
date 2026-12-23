import {
  buttonClass,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  Panel,
  TableSkeleton,
} from "@/Components/ui";
import bkash_logo from "@/images/bkash-logo.png";
import elite_buzz_logo from "@/images/reve_system.png";
import { ROUTES } from "@/Routes";
import { getAdminOrdersListApi } from "@/services/adminOrdersServices";
import { getTodaysOrderSummeryApi } from "@/services/dashboardServices";
import { getAdminSmsDashboardApi } from "@/services/smsService";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  formatDayLabel,
  formatNumber,
  formatTaka,
  parseInputValue,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import { reportControlClass } from "../ReusableComponents/ReportsUI/reportStyles";
import ChangeLine from "../ReusableComponents/SellSummeryComponents/ChangeLine";
import SalesSummeryGraphs from "../ReusableComponents/SellSummeryComponents/SalesSummeryGraphs";
import TodaysSaleSummery, {
  DayFigure,
} from "../ReusableComponents/SellSummeryComponents/TodaysSaleSummery";
import HourlySalesBreakdown from "./HourlySalesBreakdown";
import NeedsAttention from "./NeedsAttention";
import RecentOrdersTable from "./RecentOrdersTable";

const RECENT_ORDERS_LIMIT = 10;

const shiftDay = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const TodaysSummery = ({
  hideSummery,
  showSmsPanelBalance = false,
}: {
  hideSummery: boolean;
  showSmsPanelBalance?: boolean;
}) => {
  const isDashboard = showSmsPanelBalance;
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
  const { data: recentOrdersData, isLoading: isRecentOrdersLoading } = useQuery(
    recentOrdersKey(),
    recentOrdersApi,
    { refetchOnWindowFocus: true },
  );

  const { api: smsApi, getKey: smsGetKey } = getAdminSmsDashboardApi();
  const { data: smsData } = useQuery(smsGetKey(), smsApi, {
    refetchOnWindowFocus: false,
    enabled: showSmsPanelBalance,
  });

  useEffect(() => {
    refetch();
  }, [selectedDate, refetch]);

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
  };

  const smsBalance = Number(smsData?.result?.balance ?? 0);
  const isSmsBalanceLow = smsBalance < 100;

  const selectedDay = data?.result?.selectedDate;
  const previousDay = data?.result?.previousDate;

  const recentOrders: AdminSingleOrderDetails[] =
    recentOrdersData?.results ?? [];

  const maxDate = new Date();
  maxDate.setHours(maxDate.getHours() + 6);

  const dateControl = (
    <div className="flex items-center gap-1">
      <IconButton
        size="md"
        label="Previous day"
        onClick={() => handleDateChange(shiftDay(selectedDate, -1))}
      >
        <FiChevronLeft className="size-4" />
      </IconButton>
      <input
        type="date"
        aria-label="Day"
        value={toInputValue(selectedDate)}
        onChange={(e) => {
          if (e.target.value) {
            handleDateChange(parseInputValue(e.target.value));
          }
        }}
        max={toInputValue(maxDate)}
        className={reportControlClass}
      />
      <IconButton
        size="md"
        label="Next day"
        onClick={() => handleDateChange(shiftDay(selectedDate, 1))}
        disabled={toInputValue(selectedDate) >= toInputValue(maxDate)}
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

  const paymentsReceived = formatTaka(selectedDay?.totalPaymentReceived);
  const paymentsChange = (
    <ChangeLine
      current={selectedDay?.totalPaymentReceived}
      previous={previousDay?.totalPaymentReceived}
      format={formatTaka}
      suffix={`vs ${formatDayLabel(previousDay?.date)}`}
    />
  );
  const paymentsLink = ROUTES.ORDERS.PAYMENTS({ status: "Success" });

  const hourly = data?.result ? (
    <HourlySalesBreakdown dailyOrderSummeryData={data.result} />
  ) : null;

  return (
    <div className="space-y-4">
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
        <ReportSkeleton />
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="This day's figures could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : (
        <>
          <TodaysSaleSummery
            summery={selectedDay?.metrics}
            totalOrderedProducts={selectedDay?.totalOrderedProducts}
            estimatedProfit={selectedDay?.estimatedProfit}
            previousData={previousDay}
            extra={
              isDashboard ? undefined : (
                <DayFigure
                  label={
                    <Link
                      to={paymentsLink}
                      className="underline decoration-gray-300 underline-offset-2 hover:text-brand-600"
                    >
                      Received by bKash
                    </Link>
                  }
                  value={paymentsReceived}
                >
                  {paymentsChange}
                </DayFigure>
              )
            }
          />

          {isDashboard ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
              {hourly}
              <div className="grid content-start gap-4 md:grid-cols-2 xl:grid-cols-1">
                <NeedsAttention />
                <Panel title="Payments and SMS" flush>
                  <div className="divide-y divide-line">
                    <Link
                      to={paymentsLink}
                      className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
                    >
                      <img
                        src={bkash_logo}
                        alt=""
                        className="mt-0.5 h-6 w-10 shrink-0 object-contain"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">
                          Received by bKash this day
                        </p>
                        <p className="text-base font-semibold text-gray-900 tabular-nums">
                          {paymentsReceived}
                        </p>
                        {paymentsChange}
                      </div>
                    </Link>
                    <Link
                      to={ROUTES.ELIT_BUZZ()}
                      className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
                    >
                      <img
                        src={elite_buzz_logo}
                        alt=""
                        className="mt-0.5 h-6 w-10 shrink-0 object-contain"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500">
                          SMS balance, Reve Systems
                        </p>
                        <p className="text-base font-semibold text-gray-900 tabular-nums">
                          {smsData ? `${formatNumber(smsBalance)} SMS` : "–"}
                        </p>
                        {smsData && isSmsBalanceLow ? (
                          <p className="text-xs font-medium text-red-700">
                            Running low, please recharge
                          </p>
                        ) : null}
                      </div>
                    </Link>
                  </div>
                </Panel>
              </div>
            </div>
          ) : (
            hourly
          )}

          {selectedDay?.summery?.brands?.length ? (
            <SalesSummeryGraphs
              hideGraph={hideSummery}
              data={selectedDay.summery}
              customerTypes={selectedDay.customerAnalytics}
            />
          ) : null}
        </>
      )}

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
      >
        {isRecentOrdersLoading ? (
          <TableSkeleton rows={5} />
        ) : recentOrders.length ? (
          <RecentOrdersTable orders={recentOrders} />
        ) : (
          <EmptyState
            title="No orders yet"
            message="New orders will appear here as they come in."
          />
        )}
      </Panel>
    </div>
  );
};

export default TodaysSummery;

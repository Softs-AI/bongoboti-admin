import {
  DateField,
  ErrorState,
  IconButton,
  Panel,
} from "@/Components/ui";
import { Kpi } from "@/Components/ui/charts";
import { ROUTES } from "@/Routes";
import { getTodaysOrderSummeryApi } from "@/services/dashboardServices";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import {
  formatDayLabel,
  formatTaka,
  parseInputValue,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import { REPORT_QUERY } from "../ReusableComponents/ReportsUI/reportQuery";
import ReportSkeleton from "../ReusableComponents/ReportsUI/ReportSkeleton";
import SalesSummeryGraphs from "../ReusableComponents/SellSummeryComponents/SalesSummeryGraphs";
import TodaysSaleSummery from "../ReusableComponents/SellSummeryComponents/TodaysSaleSummery";
import HourlySalesBreakdown from "./HourlySalesBreakdown";
import RecentOrdersPanel from "./RecentOrdersPanel";

const shiftDay = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

/** One day in full: the Daily tab of the sales reports. */
const TodaysSummery = ({
  hideSummery,
}: {
  hideSummery: boolean;
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { api, getKey } = getTodaysOrderSummeryApi(selectedDate);
  const { data, isLoading, isError, isFetching, isPreviousData, refetch } =
    useQuery(getKey(), api, { ...REPORT_QUERY, refetchOnWindowFocus: true });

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

  const daySummary = (
    <TodaysSaleSummery
      summery={selectedDay?.metrics}
      totalOrderedProducts={selectedDay?.totalOrderedProducts}
      estimatedProfit={selectedDay?.estimatedProfit}
      previousData={previousDay}
      extra={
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
      }
    />
  );
  const hourly = data?.result ? (
    <HourlySalesBreakdown dailyOrderSummeryData={data.result} />
  ) : null;

  return (
    <div className="space-y-5">
      <ReportSectionHeader
        title="Daily report"
        description={dayDescription}
        actions={dateControl}
      />

      {isLoading ? (
        <ReportSkeleton />
      ) : isError ? (
        <Panel flush>
          <ErrorState
            message="This day's figures could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : (
        <div
          aria-busy={isFetching}
          className={`space-y-5 transition-opacity duration-150 ${isPreviousData ? "opacity-60" : ""}`}
        >
          {daySummary}
          {hourly}
        </div>
      )}

      {selectedDay?.summery?.brands?.length ? (
        <SalesSummeryGraphs
          hideGraph={hideSummery}
          data={selectedDay.summery}
          customerTypes={selectedDay.customerAnalytics}
        />
      ) : null}

      <RecentOrdersPanel />
    </div>
  );
};

export default TodaysSummery;

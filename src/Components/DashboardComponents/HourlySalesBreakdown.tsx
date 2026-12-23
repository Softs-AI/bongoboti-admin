import { Panel, Segmented } from "@/Components/ui";
import { BarChart, Change, ChartEmpty } from "@/Components/ui/charts";
import { DailyOrderSummeryData } from "@/Types/dashboardTypes";
import { ReactNode, useState } from "react";
import {
  formatDayLabel,
  formatNumber,
  formatTaka,
} from "../ReusableComponents/ReportsUI/reportFormatters";

const HourlySalesBreakdown = ({
  dailyOrderSummeryData,
}: {
  dailyOrderSummeryData: DailyOrderSummeryData;
}) => {
  const selectedDateLabel =
    formatDayLabel(dailyOrderSummeryData?.selectedDate?.date) || "Selected day";
  const previousDateLabel =
    formatDayLabel(dailyOrderSummeryData?.previousDate?.date) || "Previous day";

  const formatHourRange = (hour: number) => {
    const to12Hour = (h: number) => {
      const period = h < 12 ? "AM" : "PM";
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      return { hour12, period };
    };

    const start = to12Hour(hour);
    const end = to12Hour((hour + 1) % 24);

    return `${start.hour12} ${start.period} – ${end.hour12} ${end.period}`;
  };

  /** "2 PM" — the axis reads better with a single hour than a range. */
  const formatHour = (hour: number) => {
    const period = hour < 12 ? "AM" : "PM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12} ${period}`;
  };

  // Always show graph from 12AM → 11PM
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const todayMap = new Map(
    (dailyOrderSummeryData?.selectedDate?.hourlyBreakdown ?? []).map((h) => [
      h.hour,
      h.totalOrders,
    ])
  );

  const yesterdayMap = new Map(
    (dailyOrderSummeryData?.previousDate?.hourlyBreakdown ?? []).map((h) => [
      h.hour,
      h.totalOrders,
    ])
  );

  const todayAmountMap = new Map(
    (dailyOrderSummeryData?.selectedDate?.hourlyBreakdown ?? []).map((h) => [
      h.hour,
      // Sales = value of all orders placed that hour, cancelled included
      // (falls back to the older paid-amount figure on an older API).
      h.totalSales ?? h.totalRevenue,
    ])
  );

  const yesterdayAmountMap = new Map(
    (dailyOrderSummeryData?.previousDate?.hourlyBreakdown ?? []).map((h) => [
      h.hour,
      // Sales = value of all orders placed that hour, cancelled included
      // (falls back to the older paid-amount figure on an older API).
      h.totalSales ?? h.totalRevenue,
    ])
  );

  const todaySeriesData = hours.map((hour) => todayMap.get(hour) ?? 0);

  const yesterdaySeriesData = hours.map((hour) => yesterdayMap.get(hour) ?? 0);

  const todayAmountSeriesData = hours.map(
    (hour) => todayAmountMap.get(hour) ?? 0
  );

  const yesterdayAmountSeriesData = hours.map(
    (hour) => yesterdayAmountMap.get(hour) ?? 0
  );

  // Dhaka time, as the API buckets hours in Asia/Dhaka.
  const dhakaNow = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }),
  );
  const todayLabel = [
    String(dhakaNow.getDate()).padStart(2, "0"),
    String(dhakaNow.getMonth() + 1).padStart(2, "0"),
    dhakaNow.getFullYear(),
  ].join("-");
  // A past day is compared in full; today only up to the hour it is now.
  const isViewingToday = dailyOrderSummeryData?.selectedDate?.date === todayLabel;
  const currentHour = isViewingToday ? dhakaNow.getHours() : 23;

  // Order Count
  const todayTillCurrentHour = todaySeriesData
    .slice(0, currentHour + 1)
    .reduce((sum, value) => sum + value, 0);

  const yesterdayTillCurrentHour = yesterdaySeriesData
    .slice(0, currentHour + 1)
    .reduce((sum, value) => sum + value, 0);

  // Order Amount
  const todayAmountTillCurrentHour = todayAmountSeriesData
    .slice(0, currentHour + 1)
    .reduce((sum, value) => sum + value, 0);

  const yesterdayAmountTillCurrentHour = yesterdayAmountSeriesData
    .slice(0, currentHour + 1)
    .reduce((sum, value) => sum + value, 0);

  /* Orders or Sales drives which pair of maps the chart reads. */
  const [metric, setMetric] = useState<"orders" | "sales">("orders");
  const isSales = metric === "sales";

  const todayValues = isSales ? todayAmountSeriesData : todaySeriesData;
  const previousValues = isSales
    ? yesterdayAmountSeriesData
    : yesterdaySeriesData;

  const peakValue = Math.max(...todayValues);
  const peakHour = todayValues.indexOf(peakValue);

  const todayTotal = todayValues.reduce(
    (sum: number, value: number) => sum + value,
    0
  );
  const previousTotal = previousValues.reduce(
    (sum: number, value: number) => sum + value,
    0
  );

  const todayCancelled = (
    dailyOrderSummeryData?.selectedDate?.hourlyBreakdown ?? []
  ).reduce((sum, h) => sum + Number(h.cancelledSales ?? 0), 0);

  const formatValue = isSales ? formatTaka : formatNumber;
  const hasOrders = todayTotal > 0 || previousTotal > 0;

  return (
    <Panel
      title="Hour by hour"
      description={`${selectedDateLabel} against ${previousDateLabel}`}
      actions={
        <Segmented
          label="Chart figure"
          value={metric}
          onChange={setMetric}
          options={[
            { value: "orders", label: "Orders" },
            { value: "sales", label: "Sales" },
          ]}
        />
      }
    >
      {hasOrders ? (
        <>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-figure font-semibold text-gray-900 tabular-nums">
              {formatValue(
                isSales ? todayAmountTillCurrentHour : todayTillCurrentHour,
              )}
            </p>
            <Change
              current={
                isSales ? todayAmountTillCurrentHour : todayTillCurrentHour
              }
              previous={
                isSales
                  ? yesterdayAmountTillCurrentHour
                  : yesterdayTillCurrentHour
              }
              format={formatValue}
              versus={
                isViewingToday
                  ? `vs ${previousDateLabel} up to the same hour`
                  : `vs ${previousDateLabel}`
              }
            />
          </div>

          <BarChart
            label={`${isSales ? "Sales" : "Orders"} per hour, ${selectedDateLabel} against ${previousDateLabel}`}
            height={245}
            categories={hours.map((hour) => formatHour(hour))}
            tooltipTitle={(index) => formatHourRange(index)}
            series={[
              { name: selectedDateLabel, data: todayValues },
              { name: previousDateLabel, data: previousValues, comparison: true },
            ]}
            format={
              isSales
                ? "taka"
                : (value) =>
                    `${formatNumber(value)} ${value === 1 ? "order" : "orders"}`
            }
          />

          <dl className="mt-1 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 lg:grid-cols-4">
            <HourStat label="Peak hour">
              {peakValue ? formatHourRange(peakHour) : "–"}
            </HourStat>
            <HourStat label="In the peak hour">
              {formatValue(peakValue)}
            </HourStat>
            <HourStat label="By the end of it">
              {formatValue(
                todayValues
                  .slice(0, peakHour + 1)
                  .reduce((sum, value) => sum + value, 0),
              )}
              <span className="ml-1 font-normal text-gray-500">
                of {formatValue(todayTotal)}
              </span>
            </HourStat>
            <HourStat label="Whole day">
              {formatValue(todayTotal)}
              <span className="ml-1 font-normal text-gray-500">
                vs {formatValue(previousTotal)}
              </span>
              {isViewingToday ? (
                <Change
                  current={todayTotal}
                  previous={previousTotal}
                  format={formatValue}
                />
              ) : null}
              {isSales && todayCancelled > 0 ? (
                <p className="text-xs font-normal text-gray-500">
                  Includes {formatValue(todayCancelled)} cancelled
                </p>
              ) : null}
            </HourStat>
          </dl>
        </>
      ) : (
        <ChartEmpty
          message={`No orders on ${selectedDateLabel} or ${previousDateLabel}.`}
        />
      )}
    </Panel>
  );
};

const HourStat = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="min-w-0">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="mt-0.5 text-ui font-medium text-gray-900 tabular-nums">
      {children}
    </dd>
  </div>
);

export default HourlySalesBreakdown;

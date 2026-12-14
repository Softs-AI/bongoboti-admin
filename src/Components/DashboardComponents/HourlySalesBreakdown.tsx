import { DailyOrderSummeryData } from "@/Types/dashboardTypes";
import type { ApexOptions } from "apexcharts";
import { useMemo, useState } from "react";
import ReactApexChart from "react-apexcharts";

const HourlySalesBreakdown = ({
  dailyOrderSummeryData,
}: {
  dailyOrderSummeryData: DailyOrderSummeryData;
}) => {
  const selectedDateLabel =
    dailyOrderSummeryData?.selectedDate?.date ?? "Today (selected)";
  const previousDateLabel =
    dailyOrderSummeryData?.previousDate?.date ?? "Yesterday (previous)";

  const formatHourRange = (hour: number) => {
    const to12Hour = (h: number) => {
      const period = h < 12 ? "AM" : "PM";
      const hour12 = h % 12 === 0 ? 12 : h % 12;
      return { hour12, period };
    };

    const start = to12Hour(hour);
    const end = to12Hour((hour + 1) % 24);

    return `${start.hour12}${start.period}-${end.hour12}${end.period}`;
  };

  /** "2PM" — the axis reads better with a single hour than a range. */
  const formatHour = (hour: number) => {
    const period = hour < 12 ? "AM" : "PM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12}${period}`;
  };

  // Always show graph from 12AM → 11PM
  const hours = Array.from({ length: 24 }, (_, i) => i);

  /*
  =========================================
  ORDER COUNT MAP
  =========================================
  */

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

  /*
  =========================================
  ORDER AMOUNT MAP
  =========================================
  */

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

  /*
  =========================================
  SERIES DATA
  =========================================
  */

  const todaySeriesData = hours.map((hour) => todayMap.get(hour) ?? 0);

  const yesterdaySeriesData = hours.map((hour) => yesterdayMap.get(hour) ?? 0);

  const todayAmountSeriesData = hours.map(
    (hour) => todayAmountMap.get(hour) ?? 0
  );

  const yesterdayAmountSeriesData = hours.map(
    (hour) => yesterdayAmountMap.get(hour) ?? 0
  );

  /*
  =========================================
  CURRENT HOUR COMPARISON
  =========================================
  */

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

  const comparisonDiff = todayTillCurrentHour - yesterdayTillCurrentHour;

  // Order Amount
  const todayAmountTillCurrentHour = todayAmountSeriesData
    .slice(0, currentHour + 1)
    .reduce((sum, value) => sum + value, 0);

  const yesterdayAmountTillCurrentHour = yesterdayAmountSeriesData
    .slice(0, currentHour + 1)
    .reduce((sum, value) => sum + value, 0);

  const amountComparisonDiff =
    todayAmountTillCurrentHour - yesterdayAmountTillCurrentHour;

  /*
  =========================================
  CHART SERIES
  =========================================
  */

  /* Orders or Sales drives which pair of maps the chart reads. */
  const [metric, setMetric] = useState<"orders" | "sales">("orders");
  const isSales = metric === "sales";

  const todayValues = isSales ? todayAmountSeriesData : todaySeriesData;
  const previousValues = isSales
    ? yesterdayAmountSeriesData
    : yesterdaySeriesData;

  const peak = useMemo(() => {
    let index = 0;
    let value = 0;
    todayValues.forEach((entry: number, hour: number) => {
      if (entry > value) {
        value = entry;
        index = hour;
      }
    });
    return { hour: index, value };
  }, [todayValues]);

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

  const formatValue = (value: number) =>
    isSales ? `৳${Math.round(value).toLocaleString()}` : `${value}`;

  const series = [
    {
      name: selectedDateLabel,
      type: "column",
      data: todayValues,
    },
    {
      name: previousDateLabel,
      type: "line",
      data: previousValues,
    },
  ];

  const options: ApexOptions = {
    chart: {
      type: "line",
      toolbar: { show: false },
      fontFamily: "inherit",
      zoom: { enabled: false },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "45%",
        borderRadius: 3,
      },
    },
    dataLabels: { enabled: false },
    stroke: {
      width: [0, 3],
      curve: "smooth",
    },
    markers: { size: 0, hover: { size: 4 } },
    xaxis: {
      categories: hours.map((hour) => formatHour(hour)),
      tickPlacement: "on",
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: "#9ca3af", fontSize: "10px" } },
    },
    yaxis: {
      labels: {
        style: { colors: "#9ca3af", fontSize: "10px" },
        formatter: (value) =>
          isSales ? `${Math.round(value / 1000)}k` : `${Math.round(value)}`,
      },
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      markers: { size: 5 },
      fontSize: "11px",
    },
    tooltip: {
      shared: true,
      intersect: false,
      y: {
        formatter: (value) =>
          isSales
            ? `৳${Math.round(value ?? 0).toLocaleString()}`
            : `${value ?? 0} orders`,
      },
    },
    colors: ["#3B82F6", "#F59E0B"],
    grid: {
      borderColor: "#f1f5f9",
      strokeDashArray: 4,
    },
  };

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-sky-100 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 bg-sky-50/70 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-gray-900">
            Hourly order comparison
          </h2>
          <p className="mt-0.5 text-[11px] text-gray-500">
            {selectedDateLabel} against {previousDateLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* how the day is tracking against the same point yesterday */}
          <span
            title={
              isViewingToday
                ? `${selectedDateLabel} vs ${previousDateLabel}, both up to ${formatHourRange(currentHour)}`
                : `${selectedDateLabel} vs ${previousDateLabel}, whole day`
            }
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              (isSales ? amountComparisonDiff : comparisonDiff) >= 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {(isSales ? amountComparisonDiff : comparisonDiff) >= 0 ? "+" : "-"}
            {formatValue(Math.abs(isSales ? amountComparisonDiff : comparisonDiff))}
            <span className="font-medium opacity-70">
              {isViewingToday ? `vs same time ${previousDateLabel}` : `vs ${previousDateLabel}`}
            </span>
          </span>

          {/* segmented metric switch */}
          <div className="flex items-center rounded-lg bg-white p-0.5 shadow-sm ring-1 ring-sky-100">
            {(["orders", "sales"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMetric(option)}
                className={`cursor-pointer rounded-md px-3 py-1 text-[11px] font-semibold capitalize transition ${
                  metric === option
                    ? "bg-sky-500 text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="px-2 pt-2">
        <ReactApexChart
          options={options}
          series={series}
          type="line"
          height={300}
        />
      </div>

      {/* peak + comparison strip */}
      <div className="grid grid-cols-2 gap-px border-t border-sky-100 bg-sky-100 md:grid-cols-4">
        <PeakStat label="Peak hour" value={formatHourRange(peak.hour)} />
        <PeakStat label="At peak" value={formatValue(peak.value)} />
        <PeakStat
          label="By peak hour"
          value={
            <>
              {formatValue(
                todayValues
                  .slice(0, peak.hour + 1)
                  .reduce((sum: number, value: number) => sum + value, 0)
              )}
              <span className="ml-1 text-[11px] font-normal text-gray-400">
                of {formatValue(todayTotal)}
              </span>
            </>
          }
        />
        <PeakStat
          label={`Whole day vs ${previousDateLabel}`}
          value={
            <>
              {formatValue(todayTotal)}
              <span className="ml-1 text-[11px] font-normal text-gray-400">
                vs {formatValue(previousTotal)}
              </span>
              <span
                className={`ml-1.5 text-[11px] font-semibold ${
                  todayTotal - previousTotal >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {todayTotal - previousTotal >= 0 ? "+" : "-"}
                {formatValue(Math.abs(todayTotal - previousTotal))}
                {previousTotal > 0
                  ? ` (${todayTotal - previousTotal >= 0 ? "+" : ""}${Math.round(((todayTotal - previousTotal) / previousTotal) * 100)}%)`
                  : ""}
              </span>
            </>
          }
          hint={
            isSales && todayCancelled > 0
              ? `incl. ${formatValue(todayCancelled)} cancelled`
              : undefined
          }
        />
      </div>
    </div>
  );
};

const PeakStat = ({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) => (
  <div className="bg-sky-50/40 px-4 py-3">
    <p className="text-[10px] font-semibold tracking-wide text-sky-700/70 uppercase">
      {label}
    </p>
    <p className="mt-0.5 text-sm font-bold text-gray-900">{value}</p>
    {hint ? <p className="mt-0.5 text-[10px] text-gray-400">{hint}</p> : null}
  </div>
);

export default HourlySalesBreakdown;
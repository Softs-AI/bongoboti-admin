import bkash_logo from "@/images/bkash-logo.png";
import elite_buzz_logo from "@/images/reve_system.png";
import { ROUTES } from "@/Routes";
import { getAdminOrdersListApi } from "@/services/adminOrdersServices";
import { getTodaysOrderSummeryApi } from "@/services/dashboardServices";
import { getAdminSmsDashboardApi } from "@/services/smsService";
import {
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  BiChevronLeft,
  BiChevronRight,
  BiTrendingDown,
  BiTrendingUp,
} from "react-icons/bi";
import { Link } from "react-router-dom";
import SalesSummeryGraphs from "../ReusableComponents/SellSummeryComponents/SalesSummeryGraphs";
import TodaysSaleSummery from "../ReusableComponents/SellSummeryComponents/TodaysSaleSummery";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import {
  parseInputValue,
  toInputValue,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import HourlySalesBreakdown from "./HourlySalesBreakdown";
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
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { api, getKey } = getTodaysOrderSummeryApi(new Date(selectedDate));
  const { data, isLoading, refetch } = useQuery(getKey(), api, {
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

  /** Payment received against the previous day, or a note when we cannot tell. */
  const paymentDelta = (() => {
    const today = data?.result?.selectedDate?.totalPaymentReceived;
    const previous = data?.result?.previousDate?.totalPaymentReceived;
    if (today === undefined || previous === undefined)
      return "No comparative data";
    const diff = today - previous;
    const sign = diff > 0 ? "+" : diff < 0 ? "-" : "";
    return `${sign} ৳ ${new Intl.NumberFormat("en-IN").format(
      Math.abs(diff),
    )} vs ${data?.result?.previousDate?.date}`;
  })();

  const recentOrders: AdminSingleOrderDetails[] =
    recentOrdersData?.results ?? [];

  const maxDate = new Date();
  maxDate.setHours(maxDate.getHours() + 6);

  const todayProfit = data?.result?.selectedDate?.estimatedProfit ?? 0;
  const previousProfit = data?.result?.previousDate?.estimatedProfit ?? 0;
  const todaySales = data?.result?.selectedDate?.metrics?.totalOrderAmount ?? 0;
  const previousSales =
    data?.result?.previousDate?.metrics?.totalOrderAmount ?? 0;
  const hasComparison = Boolean(
    data?.result?.selectedDate?.metrics && data?.result?.previousDate?.metrics,
  );
  const formatTk = (value: number) =>
    new Intl.NumberFormat("en-IN").format(Math.abs(value));

  const navButtonClass =
    "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:border-[#8a1538]/50 hover:text-[#8a1538] disabled:cursor-not-allowed disabled:opacity-40 sm:size-9";

  return (
    <div>
      {/* ------------------------------- hero banner ------------------------------ */}
      <div className="mb-3 rounded-xl border border-[#8a1538]/20 bg-gradient-to-r from-[#f4dae1] via-[#faebef] to-white px-4 py-3.5 shadow-sm sm:px-5">

        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="hidden text-[10px] font-semibold tracking-[0.2em] text-[#8a1538] uppercase sm:block">
              Dashboard
            </p>
            <h2 className="truncate text-base leading-tight font-bold text-[#670b22] sm:mt-0.5 sm:text-xl">
              Daily Order Summary
            </h2>
            <p className="mt-0.5 hidden text-sm text-gray-500 sm:block">
              {data?.result?.selectedDate?.date ?? "Loading..."}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => handleDateChange(shiftDay(selectedDate, -1))}
              className={navButtonClass}
              title="Previous day"
            >
              <BiChevronLeft size={18} />
            </button>
            <input
              type="date"
              value={toInputValue(selectedDate)}
              onChange={(e) => {
                if (e.target.value) {
                  handleDateChange(parseInputValue(e.target.value));
                }
              }}
              max={toInputValue(maxDate)}
              className="h-8 w-[8.5rem] rounded-lg border border-gray-200 bg-white px-2 text-xs font-semibold text-gray-700 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/15 focus:outline-none sm:h-9 sm:w-auto sm:px-3 sm:text-sm"
            />
            <button
              type="button"
              onClick={() => handleDateChange(shiftDay(selectedDate, 1))}
              disabled={toInputValue(selectedDate) >= toInputValue(maxDate)}
              className={navButtonClass}
              title="Next day"
            >
              <BiChevronRight size={18} />
            </button>
          </div>
        </div>

        {hasComparison ? (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#8a1538]/15 pt-3 sm:gap-2">
            <span className="text-[11px] text-gray-400">
              vs {data?.result?.previousDate?.date}
            </span>
            {[
              { label: "Profit", diff: todayProfit - previousProfit },
              { label: "Sales", diff: todaySales - previousSales },
            ].map(({ label, diff }) => (
              <span
                key={label}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold sm:px-2.5 sm:py-1 sm:text-xs ${diff >= 0 ? "bg-emerald-100/70" : "bg-rose-100/70"}`}
              >
                {diff >= 0 ? (
                  <BiTrendingUp size={14} className="text-emerald-600" />
                ) : (
                  <BiTrendingDown size={14} className="text-rose-600" />
                )}
                <span className="text-gray-500">{label}</span>
                <span
                  className={diff >= 0 ? "text-emerald-700" : "text-rose-600"}
                >
                  {diff >= 0 ? "+" : "-"}৳{formatTk(diff)}
                </span>
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {!isLoading ? (
        <>
          <div>
            <TodaysSaleSummery
              summery={data?.result?.selectedDate?.metrics}
              totalOrderedProducts={
                data?.result?.selectedDate?.totalOrderedProducts
              }
              estimatedProfit={data?.result?.selectedDate?.estimatedProfit}
              previousData={data?.result?.previousDate}
            />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* ---------------------------- payments ---------------------------- */}
            <Link
              to={ROUTES.ORDERS.PAYMENTS({ status: "Success" })}
              className="flex items-center gap-4 rounded-xl border border-pink-100 bg-gradient-to-r from-pink-50 to-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-pink-100">
                <img src={bkash_logo} alt="bKash" className="size-8 object-contain" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-pink-700/80">
                  Payments received · bKash
                </p>
                <p className="mt-1 text-2xl leading-none font-bold text-[#c2105f] tabular-nums">
                  ৳{" "}
                  {new Intl.NumberFormat("en-IN").format(
                    Number(data?.result?.selectedDate?.totalPaymentReceived ?? 0),
                  )}
                </p>
                <p className="mt-1.5 truncate text-[11px] text-pink-700/70">
                  {paymentDelta}
                </p>
              </div>
            </Link>

            {/* ------------------------------ sms ------------------------------- */}
            {showSmsPanelBalance ? (
              <Link
                to={ROUTES.ELIT_BUZZ()}
                className={`flex items-center gap-4 rounded-xl border bg-gradient-to-r to-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${isSmsBalanceLow ? "border-rose-100 from-rose-50" : "border-emerald-100 from-emerald-50"}`}
              >
                <span className="flex h-12 w-20 shrink-0 items-center justify-center rounded-xl bg-white px-2 shadow-sm ring-1 ring-emerald-100">
                  <img
                    src={elite_buzz_logo}
                    alt="Reve Systems"
                    className="h-6 w-full object-contain"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-semibold ${isSmsBalanceLow ? "text-rose-700/80" : "text-emerald-700/80"}`}>
                    SMS balance · Reve Systems
                  </p>
                  <p className={`mt-1 text-2xl leading-none font-bold tabular-nums ${isSmsBalanceLow ? "text-rose-700" : "text-emerald-700"}`}>
                    {smsBalance.toLocaleString()}{" "}
                    <span className="text-xs font-medium text-gray-400">SMS</span>
                  </p>
                  <p
                    className={`mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium ${
                      isSmsBalanceLow ? "text-rose-600" : "text-emerald-600"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${isSmsBalanceLow ? "bg-rose-500" : "bg-emerald-500"}`}
                    />
                    {isSmsBalanceLow
                      ? "Low balance — please recharge"
                      : "Balance is healthy"}
                  </p>
                </div>
              </Link>
            ) : null}
          </div>

          {data?.result?.selectedDate?.summery?.brands?.length ? (
            <SalesSummeryGraphs
              hideGraph={hideSummery}
              data={data?.result?.selectedDate?.summery}
              customerTypes={data?.result?.selectedDate?.customerAnalytics}
            />
          ) : (
            ""
          )}
          {data?.result ? (
            <HourlySalesBreakdown dailyOrderSummeryData={data?.result} />
          ) : (
            ""
          )}
          <div className="mt-3 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900">
                  Recent orders
                  <span className="rounded-full bg-[#f3e2e6] px-2 py-0.5 text-[11px] font-semibold text-[#6b1030]">
                    Last {RECENT_ORDERS_LIMIT}
                  </span>
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Newest first, across all channels
                </p>
              </div>
              <Link
                to={ROUTES.ORDERS.HOME}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#da8da0] px-3 py-1.5 text-xs font-semibold text-[#6b1030] transition hover:border-[#8a1538] hover:bg-[#faf3f5]"
              >
                View all orders
                <BiChevronRight className="text-base" />
              </Link>
            </header>

            {isRecentOrdersLoading ? (
              <SpinnerLoader />
            ) : recentOrders.length ? (
              <div className="border-t border-gray-100">
                <RecentOrdersTable orders={recentOrders} />
              </div>
            ) : (
              <p className="border-t border-gray-100 p-8 text-center text-xs text-gray-400 italic">
                No orders yet.
              </p>
            )}
          </div>
        </>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default TodaysSummery;

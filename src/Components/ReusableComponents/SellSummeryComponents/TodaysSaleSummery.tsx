import { Panel } from "@/Components/ui";
import { Kpi, KpiRow } from "@/Components/ui/charts";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { DailyOrderMetrics, SelectedDate } from "@/Types/dashboardTypes";
import { ReactElement, useContext } from "react";
import {
  formatDayLabel,
  formatNumber,
  formatTaka,
} from "../ReportsUI/reportFormatters";
import OrderStatusBreakdown, { StatusFigure } from "./OrderStatusBreakdown";

interface Props {
  summery?: DailyOrderMetrics;
  totalOrderedProducts?: number;
  estimatedProfit?: number;
  previousData?: SelectedDate;
  /** A `Kpi` for the end of the row. */
  extra?: ReactElement;
}

/** One day: sales and orders first, then profit, units and order status. */
const TodaysSaleSummery = ({
  summery,
  totalOrderedProducts,
  estimatedProfit,
  previousData,
  extra,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const isSuperAdmin = userDetails?.role === "super-admin";
  const previous = previousData?.metrics;
  const previousDay = formatDayLabel(previousData?.date);
  const versus = previousDay ? `vs ${previousDay}` : undefined;
  const isQuiet = !summery?.totalOrderCount && !previous?.totalOrderCount;

  const statuses: StatusFigure[] = [
    {
      key: "pending",
      label: "Pending",
      count: summery?.pendingOrderCount,
      amount: summery?.pendingOrderAmount,
      previousAmount: previous?.pendingOrderAmount,
      to: ROUTES.ORDERS.FILTER({ orderStatus: "Pending", page: 1 }),
    },
    {
      key: "confirmed",
      label: "Confirmed",
      count: summery?.inProgressOrderCount,
      amount: summery?.inProgressOrderAmount,
      previousAmount: previous?.inProgressOrderAmount,
    },
    {
      key: "delivered",
      label: "Delivered",
      count: summery?.deliveredOrderCount,
      amount: summery?.deliveredOrderAmount,
      previousAmount: previous?.deliveredOrderAmount,
    },
    {
      key: "cancelled",
      label: "Cancelled",
      count: summery?.cancelledOrderCount,
      amount: summery?.cancelledOrderAmount,
      previousAmount: previous?.cancelledOrderAmount,
    },
    {
      key: "returned",
      label: "Returned",
      count: summery?.refundedOrderCount,
      amount: summery?.refundedOrderAmount,
      previousAmount: previous?.refundedOrderAmount,
    },
  ];

  return (
    <Panel flush className="overflow-hidden">
      <KpiRow bare label="Day summary">
        <Kpi
          emphasis
          label="Sales"
          value={formatTaka(summery?.totalOrderAmount)}
          change={{
            current: summery?.totalOrderAmount,
            previous: previous?.totalOrderAmount,
            format: formatTaka,
            versus,
          }}
        />
        <Kpi
          label="Orders"
          value={formatNumber(summery?.totalOrderCount)}
          change={{
            current: summery?.totalOrderCount,
            previous: previous?.totalOrderCount,
            format: formatNumber,
            versus,
          }}
        />
        {isSuperAdmin ? (
          <Kpi
            label="Estimated profit"
            value={formatTaka(estimatedProfit)}
            change={{
              current: estimatedProfit,
              previous: previousData?.estimatedProfit,
              format: formatTaka,
              versus,
            }}
          />
        ) : (
          <Kpi
            label="Profit change"
            value={
              estimatedProfit !== undefined &&
              previousData?.estimatedProfit !== undefined
                ? formatTaka(estimatedProfit - previousData.estimatedProfit)
                : "–"
            }
            hint={versus}
          />
        )}
        <Kpi
          label="Products ordered"
          value={formatNumber(totalOrderedProducts)}
          change={{
            current: totalOrderedProducts,
            previous: previousData?.totalOrderedProducts,
            format: formatNumber,
            versus,
          }}
        />
        {extra}
      </KpiRow>

      <div className="border-t border-line">
        {isQuiet ? (
          <p className="px-5 py-3.5 text-ui text-gray-500">
            No orders on this day
            {previousDay ? `, and none on ${previousDay} either` : ""}.
          </p>
        ) : (
          <OrderStatusBreakdown
            total={summery?.totalOrderCount}
            note={summery?.totalOrderCount ? undefined : "No orders on this day"}
            statuses={statuses}
          />
        )}
      </div>
    </Panel>
  );
};

export default TodaysSaleSummery;

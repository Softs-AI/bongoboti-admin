import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { DailyOrderMetrics, SelectedDate } from "@/Types/dashboardTypes";
import { ReactNode, useContext } from "react";
import {
  formatDayLabel,
  formatNumber,
  formatTaka,
} from "../ReportsUI/reportFormatters";
import ChangeLine from "./ChangeLine";
import OrderStatusBreakdown from "./OrderStatusBreakdown";

interface Props {
  summery?: DailyOrderMetrics;
  totalOrderedProducts?: number;
  estimatedProfit?: number;
  previousData?: SelectedDate;
  /** Extra figure at the end of the top row. */
  extra?: ReactNode;
}

export const DayFigure = ({
  label,
  value,
  primary = false,
  children,
}: {
  label: ReactNode;
  value: ReactNode;
  /** The one figure the day is judged by. */
  primary?: boolean;
  children?: ReactNode;
}) => (
  <div className="min-w-0 bg-surface px-4 py-4">
    <p className="text-xs font-medium text-gray-500">{label}</p>
    <p
      className={`mt-1 mb-0.5 font-semibold tracking-tight text-gray-900 tabular-nums ${
        primary ? "text-2xl leading-9 sm:text-3xl" : "text-2xl leading-9"
      }`}
    >
      {value}
    </p>
    {children}
  </div>
);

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

  return (
    <section
      aria-label="Day summary"
      className="overflow-hidden rounded-lg border border-line bg-surface"
    >
      <div
        className={`grid grid-cols-2 gap-px bg-line ${
          extra ? "max-xl:[&>*:last-child]:col-span-2 xl:grid-cols-5" : "xl:grid-cols-4"
        }`}
      >
        <DayFigure
          primary
          label="Sales"
          value={formatTaka(summery?.totalOrderAmount)}
        >
          <ChangeLine
            current={summery?.totalOrderAmount}
            previous={previous?.totalOrderAmount}
            format={formatTaka}
            suffix={versus}
          />
        </DayFigure>

        {isSuperAdmin ? (
          <DayFigure
            primary
            label="Estimated profit"
            value={formatTaka(estimatedProfit)}
          >
            <ChangeLine
              current={estimatedProfit}
              previous={previousData?.estimatedProfit}
              format={formatTaka}
              suffix={versus}
            />
          </DayFigure>
        ) : (
          <DayFigure
            label="Profit change"
            value={
              estimatedProfit !== undefined &&
              previousData?.estimatedProfit !== undefined
                ? formatTaka(estimatedProfit - previousData.estimatedProfit)
                : "–"
            }
          >
            <p className="text-xs text-gray-500">{versus}</p>
          </DayFigure>
        )}

        <DayFigure
          label="Orders"
          value={formatNumber(summery?.totalOrderCount)}
        >
          <ChangeLine
            current={summery?.totalOrderCount}
            previous={previous?.totalOrderCount}
            format={formatNumber}
            suffix={versus}
          />
        </DayFigure>

        <DayFigure
          label="Products ordered"
          value={formatNumber(totalOrderedProducts)}
        >
          <ChangeLine
            current={totalOrderedProducts}
            previous={previousData?.totalOrderedProducts}
            format={formatNumber}
            suffix={versus}
          />
        </DayFigure>

        {extra}
      </div>

      <div className="border-t border-line">
        {isQuiet ? (
          <p className="px-4 py-3 text-sm text-gray-500">
            No orders on this day
            {previousDay ? `, and none on ${previousDay} either` : ""}.
          </p>
        ) : (
          <OrderStatusBreakdown
            total={summery?.totalOrderCount}
            note={summery?.totalOrderCount ? undefined : "No orders on this day"}
            statuses={[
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
            ]}
          />
        )}
      </div>
    </section>
  );
};

export default TodaysSaleSummery;

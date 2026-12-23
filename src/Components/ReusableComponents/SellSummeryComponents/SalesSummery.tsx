import { OrderSummeryType } from "@/Types/dashboardTypes";
import OrderStatusBreakdown from "./OrderStatusBreakdown";

/** Order states of a report period, in one panel. */
const SalesSummery = ({ summery }: { summery?: OrderSummeryType }) => (
  <section className="rounded-lg border border-line bg-surface">
    <OrderStatusBreakdown
      total={summery?.totalOrderCount}
      statuses={[
        {
          key: "pending",
          label: "Pending",
          count: summery?.pendingOrderCount,
          amount: summery?.pendingOrderAmount,
        },
        {
          key: "confirmed",
          label: "Confirmed",
          count: summery?.inProgressOrderCount,
          amount: summery?.inProgressOrderAmount,
        },
        {
          key: "delivered",
          label: "Delivered",
          count: summery?.deliveredOrderCount,
          amount: summery?.deliveredOrderAmount,
        },
        {
          key: "cancelled",
          label: "Cancelled",
          count: summery?.cancelledOrderCount,
          amount: summery?.cancelledOrderAmount,
        },
        {
          key: "returned",
          label: "Returned",
          count: summery?.refundedOrderCount,
          amount: summery?.refundedOrderAmount,
        },
      ]}
    />
  </section>
);

export default SalesSummery;

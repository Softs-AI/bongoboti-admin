import { formatNumber, formatTaka, StatItem, Tone } from "@/Components/ui";
import { SingleStatusWiseDataOfAffiliate } from "@/services/affiliateServices";

export const taka = (value?: number) =>
  value === undefined || value === null || Number.isNaN(Number(value))
    ? "–"
    : formatTaka(value, 2);

export const count = (value?: number) =>
  value === undefined ? "–" : formatNumber(value);

/** Super admins and admins see every affiliate; the rest see themselves. */
export const seesAllAffiliates = (role?: string) =>
  role === "super-admin" || role === "admin";

export const paymentTone = (status?: string): Tone => {
  const value = status?.toUpperCase();
  if (value === "PENDING") return "warning";
  // The API marks a settled request APPROVED; older rows say PAID.
  if (value === "PAID" || value === "APPROVED") return "success";
  return "danger";
};

/** What the affiliate earned and what is still owed to them. */
export const earningStats = (
  data?: SingleStatusWiseDataOfAffiliate,
): StatItem[] => [
  {
    key: "withdrawable",
    label: "Withdrawable",
    value: taka(data?.withdrawAbleAmount),
    hint: "Delivered, not requested yet",
  },
  {
    key: "commission",
    label: "Total commission",
    value: taka(data?.totalEarning),
    hint: "From delivered orders",
  },
  {
    key: "discount",
    label: "Discounts given",
    value: taka(data?.totalGivenDiscountToCustomer),
    hint: "To customers, by coupon",
  },
  {
    key: "net",
    label: "Net commission",
    value: data
      ? taka(
          Number(data.totalEarning) - Number(data.totalGivenDiscountToCustomer),
        )
      : "–",
    hint: "Commission minus discounts",
  },
  {
    key: "requested",
    label: "Requested",
    value: taka(data?.paymentRequestedAmount),
    hint: "Waiting to be settled",
  },
  {
    key: "paid",
    label: "Total paid",
    value: taka(data?.totalPaidAmount),
    hint: "Already received",
  },
];

/** Orders placed with the affiliate's coupons, by outcome. */
export const orderStats = (
  data?: SingleStatusWiseDataOfAffiliate,
): StatItem[] => [
  {
    key: "orders",
    label: "Total orders",
    value: count(data?.totalOrderCount),
    hint: `${taka(data?.totalOrderAmount)} in orders`,
  },
  {
    key: "pending",
    label: "Pending",
    value: count(data?.totalPendingOrderCount),
    hint: `${taka(data?.totalPendingEarning)}, added when delivered`,
  },
  {
    key: "delivered",
    label: "Delivered",
    value: count(data?.totalDeliveredOrderCount),
    hint: `${taka(data?.totalDeliveredOrderAmount)} in orders`,
  },
  {
    key: "cancelled",
    label: "Cancelled",
    value: count(data?.totalCancelledOrderCount),
    hint: `${taka(data?.totalCancelledOrderAmount)} lost`,
  },
  {
    key: "returned",
    label: "Returned",
    value: count(data?.totalReturnedOrderCount),
    hint: `${taka(data?.totalReturnedOrderAmount)} lost`,
  },
];

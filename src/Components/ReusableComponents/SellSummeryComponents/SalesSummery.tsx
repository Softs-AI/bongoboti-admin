import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { OrderSummeryType } from "@/Types/dashboardTypes";
import { useContext } from "react";
import {
  formatAmount,
  formatNumber,
  percentOf,
} from "../ReportsUI/reportFormatters";

interface Props {
  summery?: OrderSummeryType;
}

const STATUS_TONES: Record<string, { bar: string; text: string; ring: string }> =
  {
    Total: { bar: "bg-blue-500", text: "text-blue-600", ring: "border-blue-200" },
    Pending: {
      bar: "bg-amber-500",
      text: "text-amber-600",
      ring: "border-amber-200",
    },
    Confirmed: {
      bar: "bg-orange-500",
      text: "text-orange-600",
      ring: "border-orange-200",
    },
    Delivered: {
      bar: "bg-green-500",
      text: "text-green-600",
      ring: "border-green-200",
    },
    Cancelled: {
      bar: "bg-red-500",
      text: "text-red-600",
      ring: "border-red-200",
    },
    Returned: {
      bar: "bg-violet-500",
      text: "text-violet-600",
      ring: "border-violet-200",
    },
    Products: {
      bar: "bg-teal-500",
      text: "text-teal-600",
      ring: "border-teal-200",
    },
  };

const SalesSummery = ({ summery }: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const isSuperAdmin = userDetails?.role === "super-admin";

  const totalOrderCount = summery?.totalOrderCount ?? 0;

  const cards = [
    {
      label: "Products",
      count: summery?.totalDeliveredProducts,
      amount: isSuperAdmin
        ? summery?.totalProfitOnDeliveredProducts
        : undefined,
      countLabel: "units",
      amountLabel: isSuperAdmin ? "profit" : undefined,
      showShare: false,
    },
    {
      label: "Total",
      count: summery?.totalOrderCount,
      amount: summery?.totalOrderAmount,
      showShare: false,
    },
    {
      label: "Pending",
      count: summery?.pendingOrderCount,
      amount: summery?.pendingOrderAmount,
      showShare: true,
    },
    {
      label: "Confirmed",
      count: summery?.inProgressOrderCount,
      amount: summery?.inProgressOrderAmount,
      showShare: true,
    },
    {
      label: "Delivered",
      count: summery?.deliveredOrderCount,
      amount: summery?.deliveredOrderAmount,
      showShare: true,
    },
    {
      label: "Cancelled",
      count: summery?.cancelledOrderCount,
      amount: summery?.cancelledOrderAmount,
      showShare: true,
    },
    {
      label: "Returned",
      count: summery?.refundedOrderCount,
      amount: summery?.refundedOrderAmount,
      showShare: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
      {cards.map((card) => {
        const tone = STATUS_TONES[card.label] ?? STATUS_TONES.Total;
        const share = card.showShare
          ? percentOf(card.count, totalOrderCount)
          : null;

        return (
          <div
            key={card.label}
            className={`rounded-xl border bg-white p-3 shadow-sm transition hover:shadow-md ${tone.ring}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold tracking-wide text-gray-500">
                {card.label}
              </p>
              {share !== null && (
                <span className={`text-xs font-bold ${tone.text}`}>
                  {share}%
                </span>
              )}
            </div>

            <p className="mt-2 text-xl font-bold text-gray-800">
              {formatNumber(card.count)}
              {card.countLabel && (
                <span className="ml-1 text-xs font-semibold text-gray-400">
                  {card.countLabel}
                </span>
              )}
            </p>

            {card.amount !== undefined && (
              <p className={`mt-0.5 text-sm font-bold ${tone.text}`}>
                ৳ {formatAmount(card.amount)}
                {card.amountLabel && (
                  <span className="ml-1 text-[10px] font-semibold text-gray-400">
                    {card.amountLabel}
                  </span>
                )}
              </p>
            )}

            {share !== null && (
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full ${tone.bar}`}
                  style={{ width: `${Math.min(share, 100)}%` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default SalesSummery;

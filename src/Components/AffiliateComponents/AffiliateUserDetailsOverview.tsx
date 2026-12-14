"use client";
import { getAffiliateUserDetailsApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";

const AffiliateUserDetailsOverview = ({ id }: { id: string }) => {
  const { api, getKey } = getAffiliateUserDetailsApi(id ?? "");

  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const dashboardData = data?.result;

  // map each card label to a color scheme for bg, border and text
  const colorMap: Record<
    string,
    { bg: string; border: string; valueText: string; titleText: string }
  > = {
    "Total Orders": {
      bg: "bg-blue-50",
      border: "border-blue-100",
      valueText: "text-blue-700",
      titleText: "text-blue-600",
    },
    "Pending Earnings": {
      bg: "bg-yellow-50",
      border: "border-yellow-100",
      valueText: "text-yellow-700",
      titleText: "text-yellow-600",
    },
    "Total Cancelled Orders": {
      bg: "bg-red-50",
      border: "border-red-100",
      valueText: "text-red-700",
      titleText: "text-red-600",
    },
    "Total Returned Orders": {
      bg: "bg-pink-50",
      border: "border-pink-100",
      valueText: "text-pink-700",
      titleText: "text-pink-600",
    },
    "Total Earnings": {
      bg: "bg-green-50",
      border: "border-green-100",
      valueText: "text-green-700",
      titleText: "text-green-600",
    },
    "Discounts Given": {
      bg: "bg-indigo-50",
      border: "border-indigo-100",
      valueText: "text-indigo-700",
      titleText: "text-indigo-600",
    },
    "Net Profit": {
      bg: "bg-teal-50",
      border: "border-teal-100",
      valueText: "text-teal-700",
      titleText: "text-teal-600",
    },
    "Total Paid": {
      bg: "bg-purple-50",
      border: "border-purple-100",
      valueText: "text-purple-700",
      titleText: "text-purple-600",
    },
    "Withdrawable Amount": {
      bg: "bg-gray-50",
      border: "border-gray-100",
      valueText: "text-gray-700",
      titleText: "text-gray-600",
    },
    "Requested Amount": {
      bg: "bg-orange-50",
      border: "border-orange-100",
      valueText: "text-orange-700",
      titleText: "text-orange-600",
    },
  };

  const defaultColor = {
    bg: "bg-white",
    border: "border-gray-100",
    valueText: "text-blue-700",
    titleText: "text-gray-500",
  };

  const cards = [
    {
      label: "Total Orders",
      value: `${dashboardData?.totalOrderCount}(৳ ${dashboardData?.totalOrderAmount})`,
    },
    {
      label: "Pending Earnings",
      value: `৳ ${dashboardData?.totalPendingEarning.toFixed(2)}`,
    },
    /*  {
      label: "Total Order Amount",
      value: `৳ ${dashboardData?.totalOrderAmountCount.toFixed(2)}`,
    }, */
    /* {
      label: "Total Delivered Orders",
      value: dashboardData?.totalDeliveredOrderCount,
    }, */
    {
      label: "Total Cancelled Orders",
      value: dashboardData?.totalCancelledOrderCount,
    },
    {
      label: "Total Returned Orders",
      value: dashboardData?.totalReturnedOrderCount,
    },

    {
      label: "Total Earnings",
      value: `৳ ${dashboardData?.totalEarning.toFixed(2)}`,
    },

    {
      label: "Discounts Given",
      value: `৳ ${dashboardData?.totalGivenDiscountToCustomer.toFixed(2)}`,
    },
    {
      label: "Net Profit",
      value: `৳ ${(
        Number(dashboardData?.totalEarning) -
        Number(dashboardData?.totalGivenDiscountToCustomer)
      ).toFixed(2)}`,
    },
    {
      label: "Total Paid",
      value: `৳ ${dashboardData?.totalPaidAmount.toFixed(2)}`,
    },
    {
      label: "Withdrawable Amount",
      value: `৳ ${dashboardData?.withdrawAbleAmount.toFixed(2)}`,
    },

    {
      label: "Requested Amount",
      value: `৳ ${dashboardData?.paymentRequestedAmount.toFixed(2)}`,
    },
  ];

  return (
    <div className="pt-2">
      <div className="flex items-center justify-between">
        <h2 className="mb-6 text-2xl font-bold text-gray-800">
          Affiliate User Details
        </h2>
        {/*  <button
          className="rounded bg-purple-600 px-4 py-2 text-white"
          onClick={handleCreatePaymentRequest}
        >
          Request Payment
        </button> */}
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-b-2 border-t-2 border-blue-600"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, index) => {
            const scheme = colorMap[card.label] || defaultColor;
            return (
              <div
                key={index}
                className={`rounded-2xl border ${scheme.border} ${scheme.bg} p-5 shadow-sm`}
              >
                <h3 className={`mb-2 text-sm font-medium ${scheme.titleText}`}>
                  {card.label}
                </h3>
                <p className={`text-xl font-semibold ${scheme.valueText}`}>
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};;

export default AffiliateUserDetailsOverview;

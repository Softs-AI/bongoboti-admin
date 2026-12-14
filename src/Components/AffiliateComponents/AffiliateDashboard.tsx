import { ContextDataType, DataContext } from "@/Context/DataProvider";
import {
  createAffiliatePaymentRequestApi,
  getAdminAffiliateDashboardApi,
} from "@/services/affiliateServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import toast from "react-hot-toast";

const AffiliateDashboard = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);

  const { api, getKey } = getAdminAffiliateDashboardApi({
    couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
  });

  const { data, isLoading, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true, //for now true
  });

  const dashboardData = data?.result;

  const { api: AdminAddNewPaymentRequestApi } =
    createAffiliatePaymentRequestApi();
  const { mutateAsync: adminAddNewPaymentRequestMutedAsync } = useMutation(
    AdminAddNewPaymentRequestApi,
    {
      onSuccess: () => {
        refetch();
      },
    },
  );

  const handleCreatePaymentRequest = async () => {
    toast.promise(
      adminAddNewPaymentRequestMutedAsync({}),
      {
        success: "Payment Request Created Successfully",
        error: "Error Adding Payment Request",
        loading: "Adding New Payment Request",
      },
      {
        id: "add-new-products",
      },
    );
  };

  // color mapping based on label similar to overview component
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
    "Total Cancelled Earning": {
      bg: "bg-red-50",
      border: "border-red-100",
      valueText: "text-red-700",
      titleText: "text-red-600",
    },
    "Total Returned": {
      bg: "bg-pink-50",
      border: "border-pink-100",
      valueText: "text-pink-700",
      titleText: "text-pink-600",
    },
    "Total Commission": {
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
    "Net Commission": {
      bg: "bg-teal-50",
      border: "border-teal-100",
      valueText: "text-teal-700",
      titleText: "text-teal-600",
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
    "Total Paid": {
      bg: "bg-purple-50",
      border: "border-purple-100",
      valueText: "text-purple-700",
      titleText: "text-purple-600",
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
      note: "",
    },
    {
      label: "Pending Earnings",
      value: `৳ ${
        dashboardData?.totalPendingOrderCount
      }(${dashboardData?.totalPendingEarning.toFixed(2)})`,
      note: "Will be added when delivered",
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
      label: "Total Cancelled Earning",
      value: `৳ ${
        dashboardData?.totalCancelledOrderCount
      }(${dashboardData?.totalCancelledOrderAmount.toFixed(2)})`,
      note: "Customer cancelled",
    },
    {
      label: "Total Returned",
      value: `৳ ${
        dashboardData?.totalReturnedOrderCount
      }(${dashboardData?.totalReturnedOrderAmount.toFixed(2)})`,
      note: "Parcel Returned by customer",
    },

    {
      label: "Total Commission",
      value: `৳ ${dashboardData?.totalEarning.toFixed(2)}`,
      note: "Your Gross earning from orders",
    },

    {
      label: "Discounts Given",
      value: `৳ ${dashboardData?.totalGivenDiscountToCustomer.toFixed(2)}`,
      note: "Customer get discount using your coupon",
    },
    {
      label: "Net Commission",
      value: `৳ ${(
        Number(dashboardData?.totalEarning) -
        Number(dashboardData?.totalGivenDiscountToCustomer)
      ).toFixed(2)}`,
      note: "Your net earning (total-discount)",
    },
    {
      label: "Withdrawable Amount",
      value: `৳ ${dashboardData?.withdrawAbleAmount.toFixed(2)}`,
      note: "Min amount 5,000 (Net - Paid)",
    },

    {
      label: "Requested Amount",
      value: `৳ ${dashboardData?.paymentRequestedAmount.toFixed(2)}`,
      note: "Will be settled soon!",
    },
    {
      label: "Total Paid",
      value: `৳ ${dashboardData?.totalPaidAmount.toFixed(2)}`,
      note: "You already received",
    },
  ];

  return (
    <div className="pt-2">
      <div className="flex items-center justify-between">
        <h2 className="mb-6 text-2xl font-bold text-gray-800">
          Affiliate Dashboard
        </h2>
        <button
          className="rounded bg-purple-600 px-4 py-2 text-white disabled:bg-slate-500"
          onClick={handleCreatePaymentRequest}
          disabled={Number(dashboardData?.withdrawAbleAmount) < 5000}
        >
          Request Payment
        </button>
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
                <p className="text-xs font-semibold text-slate-400">
                  {card.note}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};;

export default AffiliateDashboard;

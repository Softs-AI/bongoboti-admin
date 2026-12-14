import { getAffiliatePaymentDetailsApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";

const AffiliatePaymentDetailsPageOverview = ({ id }: { id: string }) => {
  const { api, getKey } = getAffiliatePaymentDetailsApi(id ?? "");

  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const payment = data?.result;

  if (isLoading) {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (!payment) {
    return <div className="p-6 text-center">No payment data found.</div>;
  }

  return (
    <div className="space-y-8 p-1">
      <h2 className="text-2xl font-semibold">Affiliate Payment Details</h2>

      <div className="flex items-center justify-between gap-4">
        {/* Affiliate Info */}
        <div className="w-full rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-lg font-medium">Affiliate User Info</h3>
          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="font-medium">Name:</span>{" "}
              {payment.affiliateUser.name}
            </div>
            <div>
              <span className="font-medium">Email:</span>{" "}
              {payment.affiliateUser.email}
            </div>
            <div>
              <span className="font-medium">Phone:</span>{" "}
              {payment.affiliateUser.mobileNumber}
            </div>
            <div>
              <span className="font-medium">Role:</span>{" "}
              {payment.affiliateUser.role}
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="w-full rounded-lg bg-white p-6 shadow">
          <h3 className="mb-4 text-lg font-medium">Payment Summary</h3>
          <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="font-medium">Amount:</span> ৳
              {payment.amount.toFixed(2)}
            </div>
            <div>
              <span className="font-medium">Status:</span> {payment.status}
            </div>
            <div>
              <span className="font-medium">Created:</span>{" "}
              {new Date(payment.createdAt).toLocaleString()}
            </div>
            <div>
              <span className="font-medium">Updated:</span>{" "}
              {new Date(payment.updatedAt).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Coupon Orders */}
      <div className="rounded-lg bg-white p-1 shadow">
        <h3 className="mb-4 text-lg font-medium">
          Coupon Orders ({payment.couponOrders.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Order ID</th>
                <th className="border px-4 py-2 text-left">Customer</th>
                <th className="border px-4 py-2 text-left">Phone</th>
                <th className="border px-4 py-2 text-left">Order Status</th>
                <th className="border px-4 py-2 text-left">Total Amount</th>
                <th className="border px-4 py-2 text-left">Gross Profit</th>
                <th className="border px-4 py-2 text-left">
                  Customer Discount
                </th>
                <th className="border px-4 py-2 text-left">Net Profit</th>
                <th className="border px-4 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {payment.couponOrders.map((order) => (
                <tr key={order._id} className="border-t">
                  <td className="border px-4 py-2">
                    {order.orderDetails?.orderId || "-"}
                  </td>
                  <td className="border px-4 py-2">
                    {order.orderDetails?.name || "-"}
                  </td>
                  <td className="border px-4 py-2">
                    {order.orderDetails?.phoneNumber || "-"}
                  </td>
                  <td className="border px-4 py-2">
                    {order.orderDetails?.orderStatus || "-"}
                  </td>
                  <td className="border px-4 py-2">
                    ৳{order.totalOrderAmount.toFixed(2)}
                  </td>
                  <td className="border px-4 py-2">
                    ৳{order.generatedProfitOnAffiliate.toFixed(2)}
                  </td>
                  <td className="border px-4 py-2">
                    ৳{order.discount.toFixed(2)}
                  </td>
                  <td className="border px-4 py-2">
                    ৳
                    {(
                      order.generatedProfitOnAffiliate - order.discount
                    ).toFixed(2)}
                  </td>
                  <td className="border px-4 py-2 capitalize">
                    {order.paymentStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AffiliatePaymentDetailsPageOverview;

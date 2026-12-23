import {
  Badge,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  TableSkeleton,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAffiliatePaymentDetailsApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";
import { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AdminTable,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import StatusViewer from "../ReusableComponents/StatusViewer";
import { paymentTone, taka } from "./affiliateFigures";

const BACK = { to: ROUTES.AFFILIATE.PAYMENTS, label: "Affiliate payments" };

const dateTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const AffiliatePaymentDetailsPageOverview = ({ id }: { id: string }) => {
  const { api, getKey } = getAffiliatePaymentDetailsApi(id ?? "");

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const payment = data?.result;

  if (isLoading || !payment) {
    return (
      <>
        <PageHeader title="Payment request" back={BACK} />
        <Panel flush>
          {isLoading ? (
            <TableSkeleton rows={5} />
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : (
            <EmptyState title="Payment request not found" />
          )}
        </Panel>
      </>
    );
  }

  return (
    <div className="pb-6">
      <PageHeader
        back={BACK}
        title={
          <span className="flex flex-wrap items-center gap-2.5 tabular-nums">
            {taka(payment.amount)}
            <Badge tone={paymentTone(payment.status)} className="capitalize">
              {payment.status.toLowerCase()}
            </Badge>
          </span>
        }
        description={`Requested by ${payment.affiliateUser.name} on ${dateTime(payment.createdAt)}`}
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel
          title={`Coupon orders (${payment.couponOrders.length})`}
          flush
        >
          {payment.couponOrders.length ? (
            <div className="overflow-x-auto rounded-b-lg">
              <AdminTable minWidth="min-w-[960px]">
                <thead>
                  <tr>
                    <th className={adminTh}>Order</th>
                    <th className={adminTh}>Customer</th>
                    <th className={adminTh}>Order status</th>
                    <th className={adminThRight}>Total</th>
                    <th className={adminThRight}>Gross profit</th>
                    <th className={adminThRight}>Discount</th>
                    <th className={adminThRight}>Net profit</th>
                    <th className={adminTh}>Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {payment.couponOrders.map((order) => (
                    <tr key={order._id} className={adminRowClass()}>
                      <td className={adminTd}>
                        {order.orderDetails?.orderId ? (
                          <Link
                            to={ROUTES.ORDERS.VIEW(order.orderDetails.orderId)}
                            className="font-medium whitespace-nowrap text-gray-900 hover:text-brand-600 hover:underline"
                          >
                            {order.orderDetails.orderId}
                          </Link>
                        ) : (
                          "–"
                        )}
                      </td>
                      <td className={adminTd}>
                        {order.orderDetails?.name || "–"}
                        <p className="text-xs text-gray-500 tabular-nums">
                          {order.orderDetails?.phoneNumber || "–"}
                        </p>
                      </td>
                      <td className={adminTd}>
                        {order.orderDetails?.orderStatus ? (
                          <StatusViewer
                            status={order.orderDetails.orderStatus}
                          />
                        ) : (
                          "–"
                        )}
                      </td>
                      <td className={adminTdRight}>
                        {taka(order.totalOrderAmount)}
                      </td>
                      <td className={adminTdRight}>
                        {taka(order.generatedProfitOnAffiliate)}
                      </td>
                      <td className={adminTdRight}>{taka(order.discount)}</td>
                      <td
                        className={`${adminTdRight} font-medium text-gray-900`}
                      >
                        {taka(order.generatedProfitOnAffiliate - order.discount)}
                      </td>
                      <td className={`${adminTd} capitalize`}>
                        {order.paymentStatus?.toLowerCase()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </AdminTable>
            </div>
          ) : (
            <EmptyState title="No coupon orders" />
          )}
        </Panel>

        <Panel title="Affiliate">
          <dl className="flex flex-col gap-3 text-sm">
            <Info label="Name">{payment.affiliateUser.name}</Info>
            <Info label="Email">{payment.affiliateUser.email}</Info>
            <Info label="Phone">{payment.affiliateUser.mobileNumber}</Info>
            <Info label="Role">{payment.affiliateUser.role}</Info>
            <Info label="Last updated">{dateTime(payment.updatedAt)}</Info>
          </dl>
        </Panel>
      </div>
    </div>
  );
};

const Info = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="break-words text-gray-900">{children || "–"}</dd>
  </div>
);

export default AffiliatePaymentDetailsPageOverview;

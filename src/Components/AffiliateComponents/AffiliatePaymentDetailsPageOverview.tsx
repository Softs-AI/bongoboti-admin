import {
  Badge,
  CellMain,
  Column,
  DataTable,
  DescriptionList,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  StatusBadge,
  TableSkeleton,
  formatDayTime,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAffiliatePaymentDetailsApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";
import { paymentTone, taka } from "./affiliateFigures";


type CouponOrder = NonNullable<
  Awaited<ReturnType<ReturnType<typeof getAffiliatePaymentDetailsApi>["api"]>>["result"]
>["couponOrders"][number];

const columns: Column<CouponOrder>[] = [
  {
    key: "order",
    header: "Order",
    sticky: "left",
    className: "whitespace-nowrap",
    cell: ({ orderDetails }) => (
      <CellMain
        to={
          orderDetails?.orderId
            ? ROUTES.ORDERS.VIEW(orderDetails.orderId)
            : undefined
        }
        title={orderDetails?.orderId}
      />
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: ({ orderDetails }) => (
      <CellMain
        className="max-w-60"
        title={orderDetails?.name}
        meta={orderDetails?.phoneNumber}
      />
    ),
  },
  {
    key: "orderStatus",
    header: "Order status",
    cell: ({ orderDetails }) => (
      <StatusBadge status={orderDetails?.orderStatus} />
    ),
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (order) => taka(order.totalOrderAmount),
  },
  {
    key: "gross",
    header: "Gross profit",
    align: "right",
    cell: (order) => taka(order.generatedProfitOnAffiliate),
  },
  {
    key: "discount",
    header: "Discount",
    align: "right",
    cell: (order) => taka(order.discount),
  },
  {
    key: "net",
    header: "Net profit",
    align: "right",
    className: "font-medium text-gray-900!",
    cell: (order) => taka(order.generatedProfitOnAffiliate - order.discount),
  },
  {
    key: "payment",
    header: "Payment",
    className: "capitalize",
    cell: (order) => order.paymentStatus?.toLowerCase(),
  },
];

const AffiliatePaymentDetailsPageOverview = ({ id }: { id: string }) => {
  const { api, getKey } = getAffiliatePaymentDetailsApi(id ?? "");

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const payment = data?.result;

  if (isLoading || !payment) {
    return (
      <>
        <PageHeader title="Payment request" />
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

  const { affiliateUser } = payment;

  return (
    <div>
      <PageHeader
        title={<span className="tabular-nums">{taka(payment.amount)}</span>}
        status={
          <Badge dot tone={paymentTone(payment.status)} className="capitalize">
            {payment.status.toLowerCase()}
          </Badge>
        }
        description={`Requested by ${affiliateUser?.name ?? "a deleted account"} on ${formatDayTime(payment.createdAt)}`}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title={`Coupon orders (${payment.couponOrders.length})`}
          flush
          className="overflow-hidden"
        >
          <DataTable
            bare
            label="Coupon orders"
            rows={payment.couponOrders}
            rowKey={(order) => order._id}
            columns={columns}
            minWidth={960}
            empty={<EmptyState title="No coupon orders" />}
          />
        </Panel>

        <Panel title="Affiliate">
          <DescriptionList
            layout="inline"
            items={[
              { label: "Name", value: affiliateUser?.name },
              { label: "Email", value: affiliateUser?.email },
              { label: "Phone", value: affiliateUser?.mobileNumber },
              { label: "Role", value: affiliateUser?.role },
              { label: "Last updated", value: formatDayTime(payment.updatedAt) },
            ]}
          />
        </Panel>
      </div>
    </div>
  );
};

export default AffiliatePaymentDetailsPageOverview;

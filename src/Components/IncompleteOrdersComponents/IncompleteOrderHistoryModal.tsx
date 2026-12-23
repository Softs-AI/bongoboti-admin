import {
  AdminSingleOrderDetails,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import {
  Alert,
  Button,
  DescriptionList,
  Dialog,
  StatStrip,
  StatusBadge,
} from "../ui";
import {
  estimateIncompleteTotal,
  formatDateTimeFull,
  formatDuration,
  money,
} from "./incompleteOrderUtils";

interface Props {
  incompleteOrder: SingleIncompleteOrderDetails;
  /** The customer's latest real order, or null when they have none. */
  recentOrder: AdminSingleOrderDetails | null;
  onClose: () => void;
  onProcess: () => void;
  onCancelIncomplete: () => void;
}

/**
 * Compares an incomplete checkout with the customer's latest placed order, so
 * the admin can tell a duplicate attempt (cancel it) from a lost sale
 * (process it).
 */
const IncompleteOrderHistoryModal = ({
  incompleteOrder,
  recentOrder,
  onClose,
  onProcess,
  onCancelIncomplete,
}: Props) => {
  const isCancelled = incompleteOrder.status === "Cancelled";
  const hasRecent = Boolean(recentOrder);

  // positive: last order came before this attempt
  const gap =
    recentOrder?.createdAt && incompleteOrder.createdAt
      ? new Date(incompleteOrder.createdAt).getTime() -
        new Date(recentOrder.createdAt).getTime()
      : null;

  const customer = recentOrder?.userId;
  const stats = customer
    ? [
        { key: "total", label: "Orders", value: customer.totalOrderCount ?? 0 },
        {
          key: "pending",
          label: "Pending",
          value: customer.totalPendingOrderCount ?? 0,
        },
        {
          key: "successful",
          label: "Successful",
          value:
            Number(customer.totalConfirmedOrderCount ?? 0) +
            Number(customer.totalCompletedOrderCount ?? 0),
        },
        {
          key: "cancelled",
          label: "Cancelled",
          value: customer.totalCanceledOrderCount ?? 0,
        },
      ]
    : [];

  return (
    <Dialog
      open
      dismissible={false}
      size="lg"
      title={
        hasRecent
          ? "This customer has ordered before"
          : "No previous order found"
      }
      description={`${incompleteOrder.name}, ${incompleteOrder.phoneNumber}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            variant={hasRecent ? "danger" : "danger-soft"}
            onClick={onCancelIncomplete}
            disabled={isCancelled}
          >
            Cancel incomplete order
          </Button>
          <Button
            variant={hasRecent ? "secondary" : "primary"}
            onClick={onProcess}
            disabled={isCancelled}
          >
            Process order
          </Button>
        </>
      }
    >
      {hasRecent ? (
        <div className="flex flex-col gap-5">
          {gap !== null ? (
            <p className="text-sm text-gray-700">
              {gap >= 0 ? (
                <>
                  Last order was{" "}
                  <strong className="font-semibold text-gray-900">
                    {formatDuration(gap)}
                  </strong>{" "}
                  before this attempt.
                </>
              ) : (
                <>
                  Ordered{" "}
                  <strong className="font-semibold text-emerald-700">
                    {formatDuration(gap)} after
                  </strong>{" "}
                  this attempt, so it is likely already completed.
                </>
              )}
            </p>
          ) : null}
          {stats.length ? <StatStrip items={stats} /> : null}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-0 md:divide-x md:divide-line md:[&>*:first-child]:pr-6 md:[&>*:last-child]:pl-6">
            <OrderPanel
              title="Latest placed order"
              rows={[
                ["Order ID", recentOrder?.orderId || "–"],
                [
                  "Status",
                  <StatusBadge
                    key="status"
                    status={recentOrder?.orderStatus as string}
                  />,
                ],
                ["Total", money(recentOrder?.totalAmount)],
                ["Placed", formatDateTimeFull(recentOrder?.createdAt)],
              ]}
              items={
                recentOrder?.products?.map((product) => ({
                  name: product?.name || "–",
                  quantity: product.quantity,
                })) ?? []
              }
            />
            <IncompletePanel order={incompleteOrder} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <Alert tone="warning">
            {incompleteOrder.phoneNumber} has no placed orders, so this checkout
            was likely abandoned. Call the customer and process it.
          </Alert>
          <IncompletePanel order={incompleteOrder} />
        </div>
      )}
    </Dialog>
  );
};

export default IncompleteOrderHistoryModal;

const IncompletePanel = ({
  order,
}: {
  order: SingleIncompleteOrderDetails;
}) => (
  <OrderPanel
    title="This incomplete checkout"
    rows={[
      ["Status", <StatusBadge key="status" status={order.status} />],
      ["Cart value", `${money(estimateIncompleteTotal(order))} + delivery`],
      ["Tried at", formatDateTimeFull(order.createdAt)],
    ]}
    items={
      order.products?.map((product) => ({
        name: product?.productDetails?.name || "–",
        quantity: product.quantity,
      })) ?? []
    }
  />
);

const OrderPanel = ({
  title,
  rows,
  items,
}: {
  title: string;
  rows: [string, ReactNode][];
  items: { name: string; quantity: number }[];
}) => (
  <section className="min-w-0">
    <h3 className="mb-2 text-sm font-semibold text-gray-900">{title}</h3>
    <DescriptionList
      layout="inline"
      items={rows.map(([label, value]) => ({ label, value }))}
    />
    <ul className="mt-2.5 max-h-44 overflow-y-auto border-t border-line pt-2">
      {items.length ? (
        items.map((item, index) => (
          <li
            key={index}
            className="flex justify-between gap-4 py-1 text-ui text-gray-700"
          >
            <span className="min-w-0">{item.name}</span>
            <span className="shrink-0 tabular-nums">× {item.quantity}</span>
          </li>
        ))
      ) : (
        <li className="text-ui text-gray-500">No items</li>
      )}
    </ul>
  </section>
);

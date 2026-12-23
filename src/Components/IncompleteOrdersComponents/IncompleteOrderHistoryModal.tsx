import {
  AdminSingleOrderDetails,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import AdminFormModal from "../ReusableComponents/AdminFormModal";
import StatusViewer from "../ReusableComponents/StatusViewer";
import { Button, StatStrip } from "../ui";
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
    <AdminFormModal
      title={
        hasRecent
          ? "This customer has ordered before"
          : "No previous order found"
      }
      subtitle={`${incompleteOrder.name}, ${incompleteOrder.phoneNumber}`}
      maxWidth="max-w-3xl"
      onClose={onClose}
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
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
        </div>
      }
    >
      {hasRecent ? (
        <>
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
                ["Order ID", recentOrder?.orderId || "N/A"],
                [
                  "Status",
                  <StatusViewer
                    key="status"
                    status={recentOrder?.orderStatus as string}
                  />,
                ],
                ["Total", money(recentOrder?.totalAmount)],
                ["Placed", formatDateTimeFull(recentOrder?.createdAt)],
              ]}
              items={
                recentOrder?.products?.map((product) => ({
                  name: product?.name || "N/A",
                  quantity: product.quantity,
                })) ?? []
              }
            />
            <IncompletePanel order={incompleteOrder} />
          </div>
        </>
      ) : (
        <>
          <p className="rounded-md bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
            {incompleteOrder.phoneNumber} has no placed orders, so this checkout
            was likely abandoned. Call the customer and process it.
          </p>
          <IncompletePanel order={incompleteOrder} />
        </>
      )}
    </AdminFormModal>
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
      ["Status", <StatusViewer key="status" status={order.status} />],
      ["Cart value", `${money(estimateIncompleteTotal(order))} + delivery`],
      ["Tried at", formatDateTimeFull(order.createdAt)],
    ]}
    items={
      order.products?.map((product) => ({
        name: product?.productDetails?.name || "N/A",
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
    <dl>
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="flex items-baseline justify-between gap-4 py-1 text-sm"
        >
          <dt className="shrink-0 text-gray-500">{label}</dt>
          <dd className="min-w-0 text-right break-words text-gray-900 tabular-nums">
            {value}
          </dd>
        </div>
      ))}
    </dl>
    <ul className="m-0 mt-2 max-h-44 list-none overflow-y-auto border-t border-line pt-2">
      {items.length ? (
        items.map((item, index) => (
          <li
            key={index}
            className="mb-0 flex justify-between gap-4 py-1 text-sm text-gray-700"
          >
            <span className="min-w-0">{item.name}</span>
            <span className="shrink-0 tabular-nums">× {item.quantity}</span>
          </li>
        ))
      ) : (
        <li className="mb-0 text-sm text-gray-500">No items</li>
      )}
    </ul>
  </section>
);

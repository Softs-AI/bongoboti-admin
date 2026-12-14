import {
  AdminSingleOrderDetails,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiShoppingBag,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import StatusViewer from "../ReusableComponents/StatusViewer";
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
        {
          label: "Total",
          value: customer.totalOrderCount,
          tone: "text-gray-900",
        },
        {
          label: "Pending",
          value: customer.totalPendingOrderCount,
          tone: "text-amber-600",
        },
        {
          label: "Successful",
          value:
            Number(customer.totalConfirmedOrderCount ?? 0) +
            Number(customer.totalCompletedOrderCount ?? 0),
          tone: "text-emerald-600",
        },
        {
          label: "Cancelled",
          value: customer.totalCanceledOrderCount,
          tone: "text-rose-600",
        },
      ]
    : [];

  return (
    <div className="flex max-h-[90vh] w-[95vw] max-w-4xl flex-col overflow-hidden rounded-2xl bg-white text-left shadow-2xl">
      {/* header */}
      <header className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
        <div className="flex items-start gap-3">
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
              hasRecent
                ? "bg-emerald-50 text-emerald-600"
                : "bg-amber-50 text-amber-600"
            }`}
          >
            {hasRecent ? (
              <FiCheckCircle className="size-5" />
            ) : (
              <FiAlertCircle className="size-5" />
            )}
          </span>
          <div>
            <h2 className="text-base font-semibold text-gray-900 sm:text-lg">
              {hasRecent
                ? "This customer has ordered before"
                : "No previous order found"}
            </h2>
            <p className="text-xs text-gray-500">
              {incompleteOrder.name} · {incompleteOrder.phoneNumber}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
        >
          <FiX />
        </button>
      </header>

      {/* body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {hasRecent ? (
          <>
            <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              {gap !== null ? (
                <div className="flex items-center gap-2">
                  <FiClock className="text-gray-400" />
                  <p className="text-sm text-gray-700">
                    {gap >= 0 ? (
                      <>
                        Last order was{" "}
                        <strong className="text-gray-900">
                          {formatDuration(gap)}
                        </strong>{" "}
                        before this attempt
                      </>
                    ) : (
                      <>
                        Ordered{" "}
                        <strong className="text-emerald-700">
                          {formatDuration(gap)} after
                        </strong>{" "}
                        this attempt — likely already completed
                      </>
                    )}
                  </p>
                </div>
              ) : null}
              {stats.length ? (
                <div className="grid grid-cols-4 gap-2">
                  {stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-lg bg-white px-3 py-1.5 text-center ring-1 ring-gray-200"
                    >
                      <p className={`text-sm font-bold ${stat.tone}`}>
                        {stat.value ?? 0}
                      </p>
                      <p className="text-[10px] text-gray-500">{stat.label}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <OrderPanel
                title="Latest placed order"
                tone="emerald"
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
                  [
                    "Placed",
                    <DateText key="date" value={recentOrder?.createdAt} />,
                  ],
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
            <p className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {incompleteOrder.phoneNumber} has no placed orders, so this
              checkout was likely abandoned. Call the customer and process it.
            </p>
            <IncompletePanel order={incompleteOrder} />
          </>
        )}
      </div>

      {/* footer */}
      <footer className="flex flex-col-reverse gap-2 border-t border-gray-100 bg-gray-50/60 px-5 py-3 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
        >
          Close
        </button>
        <button
          type="button"
          onClick={onCancelIncomplete}
          disabled={isCancelled}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            hasRecent
              ? "bg-rose-600 text-white hover:bg-rose-700"
              : "border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
          }`}
        >
          <FiXCircle /> Cancel incomplete order
        </button>
        <button
          type="button"
          onClick={onProcess}
          disabled={isCancelled}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            hasRecent
              ? "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              : "bg-[#8a1538] text-white hover:bg-[#881733]"
          }`}
        >
          <FiShoppingBag /> Process order
        </button>
      </footer>
    </div>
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
    tone="amber"
    rows={[
      ["Status", <StatusViewer key="status" status={order.status} />],
      ["Cart value", `${money(estimateIncompleteTotal(order))} + delivery`],
      ["Tried at", <DateText key="date" value={order.createdAt} />],
    ]}
    items={
      order.products?.map((product) => ({
        name: product?.productDetails?.name || "N/A",
        quantity: product.quantity,
      })) ?? []
    }
  />
);

/** Date and time on one line, smaller than the other values. */
const DateText = ({ value }: { value?: string }) => (
  <span className="text-xs font-semibold whitespace-nowrap">
    {formatDateTimeFull(value)}
  </span>
);

const PANEL_TONES = {
  emerald: {
    ring: "border-emerald-200",
    title: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  amber: {
    ring: "border-amber-200",
    title: "text-amber-700",
    dot: "bg-amber-500",
  },
};

const OrderPanel = ({
  title,
  tone,
  rows,
  items,
}: {
  title: string;
  tone: keyof typeof PANEL_TONES;
  rows: [string, ReactNode][];
  items: { name: string; quantity: number }[];
}) => {
  const style = PANEL_TONES[tone];
  return (
    <section className={`rounded-xl border bg-white p-4 ${style.ring}`}>
      <h3
        className={`mb-3 flex items-center gap-2 text-sm font-semibold ${style.title}`}
      >
        <span className={`size-2 rounded-full ${style.dot}`} />
        {title}
      </h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-[11px] text-gray-500">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold break-all text-gray-900">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 border-t border-gray-100 pt-3">
        <p className="mb-2 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
          {items.length} item{items.length === 1 ? "" : "s"}
        </p>
        <ul className="max-h-44 space-y-1.5 overflow-y-auto">
          {items.length ? (
            items.map((item, index) => (
              <li
                key={index}
                className="flex items-start justify-between gap-3 rounded-lg bg-gray-50 px-3 py-2 text-xs"
              >
                <span className="font-medium text-gray-700">{item.name}</span>
                <span className="shrink-0 font-semibold text-gray-500">
                  ×{item.quantity}
                </span>
              </li>
            ))
          ) : (
            <li className="text-xs text-gray-400">No items</li>
          )}
        </ul>
      </div>
    </section>
  );
};

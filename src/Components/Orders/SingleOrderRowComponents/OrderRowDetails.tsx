import { Badge, Button, IconButton, formatAmount, formatNumber } from "@/Components/ui";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import { FiCopy, FiEdit2, FiSearch, FiSlash, FiUnlock } from "react-icons/fi";
import { OrderDialogKind } from "./OrderDialogs";
import OrderNotesViewer from "./OrderNotesViewer";
import {
  formatOrderDate,
  getCustomerBadge,
  getCustomerHistory,
  getDisplayIp,
  getOrderProfit,
} from "./orderRowHelpers";
import { OrderActions } from "./useOrderActions";

interface Props {
  order: AdminSingleOrderDetails;
  actions: OrderActions;
  openDialog: (kind: OrderDialogKind) => void;
  /** Filters the list by this customer's phone, and a status when given. */
  onFindCustomerOrders: (orderStatus?: string) => void;
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="min-w-0 bg-surface px-5 py-4">
    <h3 className="mb-2 text-ui font-semibold text-gray-900">{title}</h3>
    {children}
  </section>
);

const Line = ({
  label,
  action,
  className = "",
  children,
}: {
  label: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`flex min-h-7 items-center justify-between gap-3 ${className}`}
  >
    <dt className="flex min-w-0 items-center text-gray-500">
      {label}
      {action}
    </dt>
    <dd className="text-right text-gray-900 tabular-nums">{children}</dd>
  </div>
);

const editIcon = <FiEdit2 aria-hidden className="size-3.5" />;

const HISTORY = [
  { key: "success", label: "success", status: "Confirmed", dot: "bg-emerald-500" },
  { key: "pending", label: "pending", status: "Pending", dot: "bg-amber-500" },
  { key: "cancelled", label: "cancelled", status: "Cancelled", dot: "bg-red-500" },
  { key: "other", label: "other", status: "", dot: "bg-gray-400" },
] as const;

/** Everything about an order that is needed now and then: opens under its row. */
const OrderRowDetails = ({
  order,
  actions,
  openDialog,
  onFindCustomerOrders,
}: Props) => {
  const history = getCustomerHistory(order);
  const customerBadge = getCustomerBadge(order.userId);
  const { tradePrice, profit, percent } = getOrderProfit(order);
  const ip = getDisplayIp(order.userIpAddress);
  // Orders from Messenger or the panel have no address to match or block.
  const hasIp = Boolean(ip) && ip !== "not-found";
  const isIpBlocked = Boolean(order.userId?.suspendedIpAddress);
  const coupon = order.coupon?.couponDetails?.couponCode
    ? order.coupon
    : undefined;

  return (
    // Stays in view while the wide table scrolls sideways.
    <div className="sticky left-5 grid max-w-[calc(100vw-4.5rem)] grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line shadow-panel sm:grid-cols-2 lg:max-w-[calc(100vw-20.5rem)] lg:grid-cols-4 2xl:max-w-none">
      <Block title="Customer history">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Button
            size="sm"
            onClick={() => onFindCustomerOrders()}
            title="View all orders from this customer"
          >
            {formatNumber(history.total)} order{history.total === 1 ? "" : "s"}
          </Button>
          <span
            className="text-gray-500 tabular-nums"
            title="Confirmed and completed orders out of all orders"
          >
            {history.total
              ? `${history.successRate.toFixed(0)}% success`
              : "First order"}
          </span>
          <Badge tone={customerBadge.tone}>{customerBadge.label}</Badge>
        </div>
        {history.total ? (
          <div
            aria-hidden
            className="mt-3 flex h-1.5 gap-0.5 overflow-hidden rounded-full"
          >
            {HISTORY.filter(({ key }) => history[key] > 0).map((entry) => (
              <span
                key={entry.key}
                className={entry.dot}
                style={{ flexGrow: history[entry.key], flexBasis: 0 }}
              />
            ))}
          </div>
        ) : null}
        {history.total ? (
          <ul className="m-0 mt-1.5 list-none space-y-0.5">
            {HISTORY.filter(({ key }) => history[key] > 0).map((entry) => (
              <li key={entry.key} className="m-0">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!entry.status}
                  onClick={() => onFindCustomerOrders(entry.status)}
                  className="-ml-2.5 font-normal tabular-nums"
                >
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${entry.dot}`}
                  />
                  {formatNumber(history[entry.key])} {entry.label} (
                  {((history[entry.key] / history.total) * 100).toFixed(1)}%)
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </Block>

      <Block title="Delivery">
        <p className="break-words text-gray-900">
          {order.deliveryAddress || "No address"}
          {order.deliveryAddress ? (
            <IconButton
              label="Copy address"
              className="-my-2 ml-1 inline-flex align-middle"
              onClick={() => copyToClipboard(order.deliveryAddress, "Address")}
            >
              <FiCopy aria-hidden className="size-3.5" />
            </IconButton>
          ) : null}
        </p>
        <dl className="m-0 mt-2 border-t border-line pt-2">
          <Line label="Order source">{order.createdFrom || "–"}</Line>
          <Line label="Customer source">
            {order.customerSource === "not-found"
              ? "Unknown"
              : order.customerSource || "–"}
          </Line>
          {hasIp || isIpBlocked ? (
            <Line label="IP">
              <span className="flex min-w-0 items-center justify-end">
                <span className="mr-1 break-all" title={order.userIpAddress}>
                  {hasIp ? ip : "–"}
                </span>
                {hasIp ? (
                  <IconButton
                    label="Match IP info with order data"
                    onClick={() => openDialog("ip")}
                  >
                    <FiSearch aria-hidden className="size-3.5" />
                  </IconButton>
                ) : null}
                <IconButton
                  label={isIpBlocked ? "Unblock IP" : "Block IP"}
                  tone={isIpBlocked ? "neutral" : "danger"}
                  onClick={() => actions.toggleIpBlock(order)}
                >
                  {isIpBlocked ? (
                    <FiUnlock aria-hidden className="size-3.5" />
                  ) : (
                    <FiSlash aria-hidden className="size-3.5" />
                  )}
                </IconButton>
                {isIpBlocked ? <Badge tone="danger">Blocked</Badge> : null}
              </span>
            </Line>
          ) : null}
        </dl>
      </Block>

      <Block title="Amounts (৳)">
        <dl className="m-0">
          <Line label="Subtotal">
            {formatAmount(order.totalAmount - order.deliveryCharge, 2)}
          </Line>
          <Line
            label="Delivery charge"
            action={
              <IconButton
                label="Edit delivery charge"
                onClick={() => openDialog("charge")}
              >
                {editIcon}
              </IconButton>
            }
          >
            {formatAmount(order.deliveryCharge, 2)}
          </Line>
          <Line
            label="Total"
            className="my-1 min-h-9 border-y border-line font-semibold [&>dt]:text-gray-900"
          >
            {formatAmount(order.totalAmount, 2)}
          </Line>
          {actions.canSeeCosts ? (
            <>
              <Line label="Trade price">
                {formatAmount(Math.round(tradePrice), 2)}
              </Line>
              <Line
                label="Courier cost"
                action={
                  <IconButton
                    label="Edit delivery cost"
                    onClick={() => openDialog("cost")}
                  >
                    {editIcon}
                  </IconButton>
                }
              >
                {formatAmount(order.deliveryCost, 2)}
              </Line>
              <Line label="Profit" className="[&>dt]:font-medium [&>dt]:text-gray-900">
                <span
                  className={`font-semibold ${profit >= 0 ? "text-emerald-700" : "text-red-700"}`}
                  title={
                    percent !== null
                      ? `${profit.toFixed(2)} (${percent.toFixed(1)}% on trade price)`
                      : profit.toFixed(2)
                  }
                >
                  {formatAmount(Math.round(profit), 2)}
                  {percent !== null ? ` (${percent.toFixed(1)}%)` : ""}
                </span>
              </Line>
            </>
          ) : null}
          {coupon ? (
            <Line label="Coupon">
              <span
                title={`By ${coupon.couponCreatorDetails?.name || "–"}, ${coupon.paymentStatus || "–"}`}
              >
                {coupon.couponDetails.couponCode}
                {coupon.discount !== undefined
                  ? ` −${formatAmount(coupon.discount, 2)}`
                  : ""}
                <span className="block text-xs text-gray-500">
                  {[coupon.couponCreatorDetails?.name, coupon.paymentStatus]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
            </Line>
          ) : null}
        </dl>
      </Block>

      <Block title="Notes">
        <OrderNotesViewer notes={order.notes} />
        <p
          className="mt-2 text-xs text-gray-500 tabular-nums"
          title={new Date(order.updatedAt).toISOString()}
        >
          Updated {formatOrderDate(order.updatedAt)}
        </p>
      </Block>
    </div>
  );
};

export default OrderRowDetails;

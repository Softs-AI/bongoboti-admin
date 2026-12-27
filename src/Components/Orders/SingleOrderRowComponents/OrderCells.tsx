import {
  Badge,
  CellFigure,
  CellMain,
  EmptyCell,
  formatNumber,
  formatTaka,
  IconButton,
  StatusBadge,
} from "@/Components/ui";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import { ROUTES } from "@/Routes";
import ConfirmationCall from "@/Components/ConfirmationCalls/ConfirmationCall";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import { FiCopy, FiPhone } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  formatListDate,
  getCustomerBadge,
  getOrderTrackingUrl,
  getTelUrl,
  isOrderClosedUnpaid,
  shortOrderId,
} from "./orderRowHelpers";

const linkClass =
  "rounded-sm underline decoration-gray-300 underline-offset-4 hover:text-brand-600 hover:decoration-brand-600";

export const OrderIdCell = ({
  order,
  onOpen,
}: {
  order: AdminSingleOrderDetails;
  onOpen: () => void;
}) => (
    <div className="whitespace-nowrap">
      <Link
        to={ROUTES.ORDERS.VIEW(order.orderId)}
        target="_blank"
        rel="noreferrer"
        onClick={onOpen}
        className="rounded-sm font-semibold text-gray-900 tabular-nums underline-offset-2 hover:text-brand-600 hover:underline"
      >
        #{shortOrderId(order.orderId)}
      </Link>
      <p
        className="text-xs text-gray-500 tabular-nums"
        title={new Date(order.createdAt).toISOString()}
      >
        {formatListDate(order.createdAt)}
      </p>
    </div>
);

const PreOrderNote = ({ order }: { order: AdminSingleOrderDetails }) =>
  order.isPreOrder || order.products?.some((item) => item?.isPreOrder) ? (
    <p
      className="text-xs text-blue-700"
      title="This order has pre-order items. Ship when stock arrives."
    >
      Pre-order
    </p>
  ) : null;

/** Status, and that the order waits for stock. */
export const OrderStatusCell = ({
  order,
  onCalled,
}: {
  order: AdminSingleOrderDetails;
  /** Without it the list offers no call. */
  onCalled?: () => void;
}) => (
  <div className="whitespace-nowrap">
    {/* The longest status wraps, so the courier stays clear of the row actions on a laptop. */}
    <OrderCall
      order={order}
      onCalled={onCalled}
      className="max-w-52"
      beside={
        <StatusBadge
          status={order.orderStatus}
          className="max-2xl:max-w-36 max-2xl:whitespace-normal!"
        />
      }
    />
    <PreOrderNote order={order} />
  </div>
);

const OrderCall = ({
  order,
  onCalled,
  className,
  beside,
}: {
  order: AdminSingleOrderDetails;
  /** Without it the list offers no call. */
  onCalled?: () => void;
  className?: string;
  /** Kept on the button's line. */
  beside?: ReactNode;
}) =>
  onCalled ? (
    <ConfirmationCall
      order={{ ...order, totalAmount: order.dueAmount }}
      isPending={order.orderStatus === "Pending" && order.dueAmount > 0}
      placed
      onPlaced={onCalled}
      className={className}
      beside={beside}
    />
  ) : (
    beside
  );

const CustomerFlag = ({ order }: { order: AdminSingleOrderDetails }) => {
  const badge = getCustomerBadge(order.userId);
  if (order.userId?.isSuspended) return <Badge tone="danger">Blocked</Badge>;
  return badge.tone === "danger" || badge.label === "New" ? (
    <Badge tone={badge.tone}>{badge.label}</Badge>
  ) : null;
};

/** The number, with a copy button and a call link. */
const OrderPhone = ({ order }: { order: AdminSingleOrderDetails }) => {
  const telUrl = getTelUrl(order.phoneNumber);
  return (
    <div className="flex items-center text-gray-700 tabular-nums">
      <span className="mr-1 truncate">{order.phoneNumber}</span>
      <IconButton
        label="Copy phone number"
        className="-my-1.5 size-7!"
        onClick={() => copyToClipboard(order.phoneNumber, "Phone Number")}
      >
        <FiCopy aria-hidden className="size-3.5" />
      </IconButton>
      {telUrl ? (
        <a
          href={telUrl}
          title="Call customer"
          aria-label={`Call ${order.name || "customer"}`}
          className="-my-1.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900"
        >
          <FiPhone aria-hidden className="size-3.5" />
        </a>
      ) : null}
    </div>
  );
};

export const OrderCustomerCell = ({
  order,
}: {
  order: AdminSingleOrderDetails;
}) => (
  <div className="max-w-44 min-w-0">
    <CellMain
      title={order.name || "No name"}
      aside={<CustomerFlag order={order} />}
    />
    <OrderPhone order={order} />
  </div>
);

/** What is left to pay; on a closed order it is a record, not money to collect. */
export const OrderBalance = ({
  order,
}: {
  order: AdminSingleOrderDetails;
}) => {
  if (!(order.dueAmount > 0)) return <>Paid {formatTaka(order.paidAmount, 2)}</>;
  const paid =
    order.paidAmount > 0 ? `Paid ${formatTaka(order.paidAmount, 2)}` : "";
  return isOrderClosedUnpaid(order) ? (
    <span title={["Nothing to collect", paid].filter(Boolean).join(". ")}>
      Unpaid {formatTaka(order.dueAmount, 2)}
    </span>
  ) : (
    <span className="font-medium text-red-700" title={paid || undefined}>
      Due {formatTaka(order.dueAmount, 2)}
    </span>
  );
};

export const OrderTotalCell = ({
  order,
}: {
  order: AdminSingleOrderDetails;
}) => (
  <CellFigure
    strong
    value={formatTaka(order.totalAmount, 2)}
    meta={<OrderBalance order={order} />}
  />
);

/** The whole order in one cell, for phones: nothing hides to the side. */
export const OrderPhoneCell = ({
  order,
  onOpen,
  onCalled,
}: {
  order: AdminSingleOrderDetails;
  onOpen: () => void;
  /** Without it the list offers no call. */
  onCalled?: () => void;
}) => (
  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5 py-1">
    <OrderIdCell order={order} onOpen={onOpen} />
    <div className="text-right">
      <OrderTotalCell order={order} />
    </div>
    <p
      className="truncate font-medium text-gray-900"
      title={order.name || undefined}
    >
      {order.name || "No name"}
    </p>
    <div className="text-right">
      <StatusBadge status={order.orderStatus} />
    </div>
    <div className="col-span-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
      <OrderPhone order={order} />
      <div className="flex shrink-0 items-center gap-2">
        <PreOrderNote order={order} />
        <CustomerFlag order={order} />
      </div>
    </div>
    <OrderCall order={order} onCalled={onCalled} className="col-span-2" />
  </div>
);

export const OrderItemsCell = ({
  order,
  onView,
}: {
  order: AdminSingleOrderDetails;
  onView: () => void;
}) => {
  const count = order.products?.length ?? 0;
  const pieces = (order.products ?? []).reduce(
    (total, product) => total + product.quantity,
    0,
  );
  return (
    <CellMain
      className="whitespace-nowrap tabular-nums"
      title={`${count} item${count === 1 ? "" : "s"}`}
      onClick={onView}
      meta={`${formatNumber(pieces)} pcs`}
    />
  );
};

export const OrderCourierCell = ({
  order,
  onOpen,
}: {
  order: AdminSingleOrderDetails;
  onOpen: () => void;
}) => {
  const posIds = [order.posOrderId, order.posOrderSerialNo]
    .filter(Boolean)
    .join(" / ");
  return (
    <div className="max-w-44 min-w-0">
      {order.courierTracking ? (
        <Link
          to={getOrderTrackingUrl(order)}
          target="_blank"
          onClick={onOpen}
          title={`Track ${order.courierTracking}`}
          className={`${linkClass} block truncate text-gray-900`}
        >
          {order.bookedCourier ? `${order.bookedCourier} ` : ""}
          <span className="tabular-nums">{order.courierTracking}</span>
        </Link>
      ) : (
        <p className="text-gray-500">Not booked</p>
      )}
      <p
        className="truncate text-xs text-gray-500"
        title={`POS ID: ${order.posOrderId || "N/A"}, serial: ${order.posOrderSerialNo || "N/A"}`}
      >
        {order.isSentToPos || order.posOrderId
          ? `POS ${posIds || "sent"}${order.isSentToPos ? "" : " (not sent)"}`
          : "Not sent to POS"}
      </p>
    </div>
  );
};

/** Where to send it, and what the customer asked for. */
export const OrderAddressCell = ({
  order,
}: {
  order: AdminSingleOrderDetails;
}) => {
  const note = order.notes?.[0]?.message;
  if (!order.deliveryAddress && !note) return <EmptyCell />;
  return (
    <div className="max-w-64 min-w-0">
      {order.deliveryAddress ? (
        <p className="truncate" title={order.deliveryAddress}>
          {order.deliveryAddress}
        </p>
      ) : null}
      {note ? (
        <p className="truncate text-xs text-gray-500" title={note}>
          Note: {note}
        </p>
      ) : null}
    </div>
  );
};

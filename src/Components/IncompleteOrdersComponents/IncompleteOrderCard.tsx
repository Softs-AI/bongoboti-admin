import {
  IncompleteOrderProduct,
  SingleIncompleteOrderDetails,
} from "@/Types/adminOrdersTypes";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FiClock,
  FiCopy,
  FiEdit3,
  FiPhone,
  FiShield,
  FiShoppingBag,
  FiXCircle,
} from "react-icons/fi";
import OrderNotesViewer from "../Orders/SingleOrderRowComponents/OrderNotesViewer";
import ImageViewer from "../ReusableComponents/ImageViewer/ImageViewer";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { ROUTES } from "@/Routes";
import { Link } from "react-router-dom";
import ConfirmationCall from "../ConfirmationCalls/ConfirmationCall";
import { Badge, Button, IconButton, StatusBadge } from "../ui";
import {
  estimateIncompleteTotal,
  formatDateTimeFull,
  money,
  parseIpAddress,
  sourceOf,
  timeAgo,
} from "./incompleteOrderUtils";

interface Props {
  order: SingleIncompleteOrderDetails;
  serial: number;
  isCheckingHistory: boolean;
  onCheckHistory: () => void;
  onProcess: () => void;
  onFraudCheck: () => void;
  onAddNote: () => void;
  onCancel: () => void;
}

const ITEM_LIMIT = 3;

/** One abandoned checkout: who to call, what was in the cart, what to do. */
const IncompleteOrderCard = ({
  order,
  serial,
  isCheckingHistory,
  onCheckHistory,
  onProcess,
  onFraudCheck,
  onAddNote,
  onCancel,
}: Props) => {
  const status = order.status?.toLowerCase() ?? "";
  const source = sourceOf(order);
  const isPending = status === "pending";
  const ip = parseIpAddress(order.userIpAddress);
  const itemCount = order.products?.reduce(
    (sum, product) => sum + product.quantity,
    0,
  );
  const customerNote = order.notes?.[0]?.message;
  // the first note is the customer's checkout note, which the viewer skips
  const hasAdminNotes = (order.notes?.length ?? 0) > 1;

  const [showAllItems, setShowAllItems] = useState(false);
  const hiddenItemCount = Math.max(
    (order.products?.length ?? 0) - ITEM_LIMIT,
    0,
  );
  const visibleItems = showAllItems
    ? order.products
    : order.products?.slice(0, ITEM_LIMIT);

  const copy = (value: string, label: string) => {
    navigator.clipboard
      ?.writeText(value)
      .then(() => toast.success(`${label} copied`))
      .catch(() => toast.error("Couldn't copy"));
  };

  return (
    <article className="grid grid-cols-1 gap-x-8 gap-y-4 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
      {/* Customer */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xs text-gray-500 tabular-nums">{serial}</span>
          <h2 className="min-w-0 truncate text-sm font-semibold text-gray-900">
            {order.name || "Unnamed customer"}
          </h2>
          <StatusBadge status={order.status} />
          <Badge tone={source.isMessenger ? "info" : "neutral"}>{source.label}</Badge>
        </div>
        <div className="mt-1 flex items-center">
          <a
            href={`tel:${order.phoneNumber}`}
            className="mr-1 inline-flex items-center gap-1.5 text-ui font-medium text-gray-900 tabular-nums hover:text-brand-600"
          >
            <FiPhone aria-hidden className="size-3.5 text-gray-400" />
            {order.phoneNumber}
          </a>
          <IconButton
            label="Copy phone number"
            onClick={() => copy(order.phoneNumber, "Phone number")}
          >
            <FiCopy className="size-3.5" />
          </IconButton>
        </div>
        <p className="text-ui break-words text-gray-700">
          {order.deliveryAddress || (
            <span className="text-gray-500">No address</span>
          )}
        </p>
        <p
          className="mt-2 text-xs text-gray-500"
          title={formatDateTimeFull(order.updatedAt)}
        >
          Updated {timeAgo(order.updatedAt)}, {formatDateTimeFull(order.updatedAt)}
        </p>
        {ip ? (
          <p className="text-xs break-all text-gray-500 tabular-nums">
              IP {ip}
            </p>
        ) : null}
        {source.isMessenger ? (
          <Link
            to={`${ROUTES.MESSENGER}?conversation=${source.conversationId}`}
            className="text-xs font-medium text-brand-600 hover:underline"
          >
            Open the Messenger chat
          </Link>
        ) : order.sessionId ? (
          <p className="truncate text-xs text-gray-500" title={order.sessionId}>
            Session {order.sessionId}
          </p>
        ) : null}
      </div>

      {/* Cart */}
      <div className="min-w-0">
        <p className="mb-2 flex items-baseline justify-between gap-3 text-ui">
          <span className="text-gray-500 tabular-nums">
            {itemCount} item{itemCount === 1 ? "" : "s"}
          </span>
          <span className="font-semibold text-gray-900 tabular-nums">
            {money(estimateIncompleteTotal(order))}
            <span className="ml-1 text-xs font-normal text-gray-500">
              + delivery
            </span>
          </span>
        </p>
        <ul className="space-y-2">
          {visibleItems?.map((product: IncompleteOrderProduct) => (
            <li
              key={product.productDetails?._id}
              className="flex items-center gap-3"
            >
              <ImageViewer
                imageUrl={product.productDetails?.mainImageUrl}
                alt={product.productDetails?.name}
                size="size-10"
              />
              <div className="min-w-0 flex-1">
                <p
                  className="truncate text-ui text-gray-900"
                  title={product.productDetails?.name}
                >
                  {product.productDetails?.name}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {[product.productDetails?.brand, product.productDetails?.variantLabel]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
              <p className="shrink-0 text-right text-ui text-gray-900 tabular-nums">
                {product.quantity} × {money(product.productDetails?.discountPrice)}
              </p>
            </li>
          ))}
        </ul>
        {hiddenItemCount > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-1 -ml-2.5"
            aria-expanded={showAllItems}
            onClick={() => setShowAllItems((prev) => !prev)}
          >
            {showAllItems
              ? "Show fewer items"
              : `Show ${hiddenItemCount} more item${hiddenItemCount === 1 ? "" : "s"}`}
          </Button>
        ) : null}
      </div>

      {/* Actions and notes */}
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center gap-2 lg:justify-end">
          {isPending ? (
            <Button
              size="sm"
              icon={<FiShoppingBag aria-hidden />}
              onClick={onProcess}
            >
              Process order
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="ghost"
            icon={<FiClock aria-hidden />}
            onClick={onCheckHistory}
            loading={isCheckingHistory}
            title="Check this customer's previous orders"
          >
            Order history
          </Button>
          <RowActionMenu
            label="More actions"
            title={order.name || order.phoneNumber}
            groups={[
              [
                {
                  key: "fraud",
                  label: "Fraud check",
                  icon: <FiShield />,
                  onClick: onFraudCheck,
                },
                {
                  key: "process",
                  label: "Process order",
                  icon: <FiShoppingBag />,
                  hidden: isPending,
                  onClick: onProcess,
                },
                {
                  key: "note",
                  label: "Add note",
                  icon: <FiEdit3 />,
                  onClick: onAddNote,
                },
              ],
              [
                {
                  key: "cancel",
                  label: "Cancel order",
                  icon: <FiXCircle />,
                  danger: true,
                  hidden: !isPending,
                  onClick: onCancel,
                },
              ],
            ]}
          />
        </div>

        {source.isMessenger ? <ConfirmationCall order={order} isPending={order.status === "Pending"} /> : null}

        {customerNote ? (
          <p className="text-xs break-words whitespace-pre-wrap text-gray-700">
            <span className="text-gray-500">{source.isMessenger ? "AI note: " : "Customer note: "}</span>
            {customerNote}
          </p>
        ) : null}
        {hasAdminNotes ? (
          <OrderNotesViewer notes={order.notes as never} />
        ) : null}
      </div>
    </article>
  );
};

export default IncompleteOrderCard;

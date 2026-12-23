import RowActionMenu, {
  RowAction,
} from "@/Components/ReusableComponents/RowActionMenu/RowActionMenu";
import { Button, buttonClass } from "@/Components/ui";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { FaWhatsapp } from "react-icons/fa";
import {
  FiCheck,
  FiDownload,
  FiEdit2,
  FiCopy,
  FiEye,
  FiMapPin,
  FiMessageSquare,
  FiPlus,
  FiSearch,
  FiSend,
  FiShield,
  FiSlash,
  FiTruck,
  FiUnlock,
  FiUser,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { OrderDialogKind } from "./OrderDialogs";
import {
  getOrderTrackingUrl,
  getWhatsAppUrl,
  shortOrderId,
} from "./orderRowHelpers";
import { OrderActions } from "./useOrderActions";

interface Props {
  order: AdminSingleOrderDetails;
  actions: OrderActions;
  openDialog: (kind: OrderDialogKind) => void;
  /** Marks the row as the last one worked on. */
  onOpen: () => void;
  onFindCustomerOrders: () => void;
}

const canBook = (order: AdminSingleOrderDetails) =>
  order.orderStatus === "Pending" || order.orderStatus === "Confirmed";

/** Lets the menu close first, so focus lands in the dialog that opens. */
const afterMenu = (action: () => void) => () => {
  setTimeout(action, 0);
};

/** The step this order is waiting for, as a button, and everything else in a menu. */
const OrderRowActions = ({
  order,
  actions,
  openDialog,
  onOpen,
  onFindCustomerOrders,
}: Props) => {
  const isPending = order.orderStatus === "Pending";
  const isBlocked = Boolean(order.userId?.isSuspended);
  const whatsAppUrl = getWhatsAppUrl(order.phoneNumber);

  const nextStep = isPending ? (
    <Button size="sm" onClick={() => actions.updateStatus(order, "Confirmed")}>
      Confirm
    </Button>
  ) : canBook(order) && !order.courierTracking ? (
    <Button
      size="sm"
      title="Book courier"
      onClick={() => openDialog("booking")}
    >
      Book
    </Button>
  ) : order.courierTracking ? (
    <Link
      to={getOrderTrackingUrl(order)}
      target="_blank"
      onClick={onOpen}
      className={buttonClass("ghost", "sm")}
    >
      Track
    </Link>
  ) : null;

  const groups: RowAction[][] = [
    [
      {
        key: "confirm",
        label: "Confirm order",
        icon: <FiCheck />,
        hidden: !isPending,
        onClick: afterMenu(() => actions.updateStatus(order, "Confirmed")),
      },
      {
        key: "edit",
        label: "Edit order items",
        icon: <FiEdit2 />,
        hidden: !isPending,
        onClick: afterMenu(() => openDialog("edit")),
      },
      {
        key: "booking",
        label: "Book courier",
        icon: <FiTruck />,
        hidden: !canBook(order),
        onClick: afterMenu(() => openDialog("booking")),
      },
      {
        key: "track",
        label: "Track parcel",
        icon: <FiMapPin />,
        hidden: !order.courierTracking,
        to: order.courierTracking ? getOrderTrackingUrl(order) : undefined,
        newTab: true,
        onClick: onOpen,
      },
      {
        key: "pos",
        label: "Send to POS",
        icon: <FiSend />,
        hidden: Boolean(order.isSentToPos || order.posOrderId),
        onClick: afterMenu(() => openDialog("pos")),
      },
    ],
    [
      {
        key: "whatsapp",
        label: "Message on WhatsApp",
        icon: <FaWhatsapp />,
        hidden: !whatsAppUrl,
        to: whatsAppUrl,
        newTab: true,
      },
      {
        key: "copy-name",
        label: "Copy customer name",
        icon: <FiCopy />,
        hidden: !order.name,
        onClick: () => copyToClipboard(order.name, "Name"),
      },
      {
        key: "copy-address",
        label: "Copy address",
        icon: <FiCopy />,
        hidden: !order.deliveryAddress,
        onClick: () => copyToClipboard(order.deliveryAddress, "Address"),
      },
      {
        key: "message",
        label: "Send SMS",
        icon: <FiMessageSquare />,
        onClick: afterMenu(() => openDialog("sms")),
      },
      {
        key: "note",
        label: "Add note",
        icon: <FiPlus />,
        onClick: afterMenu(() => openDialog("note")),
      },
    ],
    [
      {
        key: "fraud",
        label: "Fraud check",
        icon: <FiShield />,
        onClick: afterMenu(() => openDialog("fraud")),
      },
      {
        key: "find",
        label: "Find this customer's orders",
        icon: <FiSearch />,
        onClick: afterMenu(onFindCustomerOrders),
      },
      {
        key: "edit-customer",
        label: "Edit customer details",
        icon: <FiEdit2 />,
        onClick: afterMenu(() => openDialog("customer")),
      },
      {
        key: "customer",
        label: "Customer profile",
        icon: <FiUser />,
        hidden: !order.userId?._id,
        to: order.userId?._id ? ROUTES.USERS.VIEW(order.userId._id) : undefined,
        newTab: true,
      },
    ],
    [
      {
        key: "view",
        label: "View order details",
        icon: <FiEye />,
        to: ROUTES.ORDERS.VIEW(order.orderId),
        newTab: true,
        onClick: afterMenu(onOpen),
      },
      {
        key: "pdf",
        label: "Open invoice PDF",
        icon: <FiDownload />,
        onClick: afterMenu(() => actions.openInvoice(order)),
      },
    ],
    [
      {
        key: "block",
        label: isBlocked ? "Unblock phone" : "Block phone",
        icon: isBlocked ? <FiUnlock /> : <FiSlash />,
        danger: !isBlocked,
        onClick: afterMenu(() => actions.togglePhoneBlock(order)),
      },
      {
        key: "cancel",
        label: "Cancel order",
        icon: <FiX />,
        danger: true,
        hidden: !isPending,
        onClick: afterMenu(() => actions.updateStatus(order, "Cancelled")),
      },
    ],
  ];

  return (
    <div className="flex items-center justify-end gap-1">
      {/* The menu holds the same step, so narrow screens keep the row's width. */}
      <span className="max-lg:hidden">{nextStep}</span>
      <RowActionMenu
        label={`Actions for order ${shortOrderId(order.orderId)}`}
        title={`Order #${shortOrderId(order.orderId)}`}
        groups={groups}
      />
    </div>
  );
};

export default OrderRowActions;

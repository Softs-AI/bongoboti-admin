import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { ReactNode } from "react";
import AddOrderNoteModal from "../../ReusableComponents/AddOrderNoteModal";
import AdminAddOrderDeliveryChargeOrCostModal from "../../ReusableComponents/AdminAddOrderDeliveryChargeOrCostModal";
import AdminAddOrderTrackingIdModal from "../../ReusableComponents/AdminAddOrderTrackingIdModal";
import AdminUpdateUserInformationModal from "../../ReusableComponents/AdminUpdateUserInformationModal";
import SendSingleSmsModal from "../../ReusableComponents/SendSingleSmsModal";
import FraudCheckModal from "../../SingleOrderDetails/FraudCheckModal";
import BookOrderOnCourierModal from "../BookOrderOnCourierModal";
import UpdateOrderItemsModal from "../UpdateOrderItemsModal";
import ViewOrderItemsModal from "../ViewOrderItemsModal";
import OrderSentToPosModal from "./OrderSentToPosModal";
import UserIpInfoAndOrderDataMatchModal from "./UserIpInfoAndOrderDataMatchModal";

export type OrderDialogKind =
  | "items"
  | "fraud"
  | "booking"
  | "charge"
  | "cost"
  | "customer"
  | "edit"
  | "note"
  | "sms"
  | "pos"
  | "ip"
  | "tracking";

/** The one open dialog of an order page; each entry brings its own `Dialog`. */
const OrderDialogs = ({
  kind,
  order,
  onClose,
}: {
  kind?: OrderDialogKind;
  order?: AdminSingleOrderDetails;
  onClose: () => void;
}) => {
  if (!kind || !order) return null;

  const content: Record<OrderDialogKind, () => ReactNode> = {
    items: () => (
      <ViewOrderItemsModal orderDetails={order} handleClose={onClose} />
    ),
    fraud: () => (
      <FraudCheckModal phoneNumber={order.phoneNumber} handleClose={onClose} />
    ),
    booking: () => (
      <BookOrderOnCourierModal orderDetails={order} handleClose={onClose} />
    ),
    charge: () => (
      <AdminAddOrderDeliveryChargeOrCostModal
        handleClose={onClose}
        orderDetails={order}
        type="charge"
      />
    ),
    cost: () => (
      <AdminAddOrderDeliveryChargeOrCostModal
        handleClose={onClose}
        orderDetails={order}
        type="cost"
      />
    ),
    customer: () => (
      <AdminUpdateUserInformationModal
        handleClose={onClose}
        orderDetails={order}
      />
    ),
    edit: () => (
      <UpdateOrderItemsModal handleClose={onClose} orderDetails={order} />
    ),
    note: () => <AddOrderNoteModal handleClose={onClose} orderDetails={order} />,
    sms: () => <SendSingleSmsModal handleClose={onClose} orderDetails={order} />,
    pos: () => <OrderSentToPosModal handleClose={onClose} orderDetails={order} />,
    ip: () => (
      <UserIpInfoAndOrderDataMatchModal order={order} handleClose={onClose} />
    ),
    tracking: () => (
      <AdminAddOrderTrackingIdModal handleClose={onClose} orderDetails={order} />
    ),
  };

  return content[kind]();
};

export default OrderDialogs;

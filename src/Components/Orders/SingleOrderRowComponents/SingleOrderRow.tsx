import { Badge } from "@/Components/ui";
import { formatNumber } from "@/Components/utils/PriceCalculator";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { adminUpdateOrderStatusApi } from "@/services/adminOrdersServices";
import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import { Document, pdf } from "@react-pdf/renderer";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { useMutation } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiCheck,
  FiDownload,
  FiEdit2,
  FiEye,
  FiMessageSquare,
  FiPlus,
  FiSend,
  FiShield,
  FiTruck,
  FiUser,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { getCourierTrackingUrl } from "@/services/courierServices";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import AddOrderNoteModal from "../../ReusableComponents/AddOrderNoteModal";
import AdminAddOrderDeliveryChargeOrCostModal from "../../ReusableComponents/AdminAddOrderDeliveryChargeOrCostModal";
import AdminUpdateUserInformationModal from "../../ReusableComponents/AdminUpdateUserInformationModal";
import Modal from "../../ReusableComponents/Modal/Modal";
import SinglePage from "../../ReusableComponents/PDF/SinglePage";
import SendSingleSmsModal from "../../ReusableComponents/SendSingleSmsModal";
import StatusViewer from "../../ReusableComponents/StatusViewer";
import FraudCheckModal from "../../SingleOrderDetails/FraudCheckModal";
import { confirmationModal } from "../../utils/commonModal";
import BookOrderOnCourierModal from "../BookOrderOnCourierModal";
import UpdateOrderItemsModal from "../UpdateOrderItemsModal";
import ViewOrderItemsModal from "../ViewOrderItemsModal";
import RowActionMenu from "../../ReusableComponents/RowActionMenu/RowActionMenu";
import CustomerDetailsOnOrderTable, {
  CustomerLocation,
  CustomerOrderHistory,
} from "./CustomerDetailsOnOrderTable";
import OrderNotesViewer from "./OrderNotesViewer";
import { formatOrderDate, rowIconClass } from "./orderRowHelpers";
import OrderSentToPosModal from "./OrderSentToPosModal";

interface Props {
  order: AdminSingleOrderDetails;
  recentClick?: string;
  index: number;
  selectedOrders?: AdminSingleOrderDetails[];
  handleSelectOrUnSelect: (order: AdminSingleOrderDetails) => void;
  setRecentClick: (orderId: string) => void;
  refetch: () => void;
}

const SingleOrderRow = ({
  order,
  recentClick,
  index,
  // selectedOrders,
  // handleSelectOrUnSelect,
  setRecentClick,
  refetch,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const { api: updateOrderStatusApi } = adminUpdateOrderStatusApi();

  const { mutateAsync: updateOrderStatusMutateAsync } = useMutation(
    updateOrderStatusApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );
  const [isFraudCheckModalOpen, setIsFraudCheckModalOpen] =
    useState<boolean>(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [isViewOrderItemsModalOpen, setIsViewOrderItemsModalOpen] =
    useState<boolean>(false);

  const [showAddDeliveryChargeModal, setShowAddDeliveryChargeModal] =
    useState<boolean>(false);
  const [showAddDeliveryCostModal, setShowAddDeliveryCostModal] =
    useState<boolean>(false);
  const [editUserDetailsModal, setEditUserDetailsModal] =
    useState<boolean>(false);
  const [isUpdateOrderItemsModalOpen, setIsUpdateOrderItemsModalOpen] =
    useState<boolean>(false);
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState<boolean>(false);
  const [isSendMessageModalOpen, setIsSendMessageModalOpen] =
    useState<boolean>(false);
  const [isOrderSentToPosModalOpen, setIsOrderSentToPosModalOpen] =
    useState<boolean>(false);
    const [productPurchasePrice, setProductPurchasePrice] = useState(0);

    useEffect(() => {
      let cost = 0;
      order?.products.map((product: AdminProduct) => {
        cost += product.buyingPrice * product.quantity;
      });
      setProductPurchasePrice(cost);
    }, [order]);
    

  const handleOrderCreation = async () => {
    const blob = await pdf(
      <Document>
        <SinglePage orderDetails={order} userDetails={userDetails} />
      </Document>
    ).toBlob();

    // Create a URL for the blob and open it in a new window
    const url = URL.createObjectURL(blob);
    window.open(url);
  };

  const getTotalQuantity = (products: any) =>
    products?.reduce((total: any, product: any) => total + product.quantity, 0);

  const handleUpdateOrderStatus = ({
    status,
    message,
    orderId,
    userId,
    title,
    type,
  }: {
    status: string;
    message: string;
    orderId: string;
    userId: string;
    title: string;
    type: string;
  }) => {
    const data = {
      orderId: orderId,
      message: message,
      newStatus: status,
      userId: userId,
    };
    confirmationModal(title, type, () =>
      toast.promise(
        updateOrderStatusMutateAsync(data),
        {
          success: "Order Status updated Successful",
          error: "Error updating status",
          loading: "Updating order status",
        },
        {
          id: "update-order-status",
        }
      )
    );
  };
  const handleSafeClick = (fn: () => void) => {
    setTimeout(fn, 0);
  };
  const profit =
    order.totalAmount - productPurchasePrice - order.deliveryCost;
  const profitPercent = productPurchasePrice
    ? (profit / productPurchasePrice) * 100
    : null;
  const coupon = order?.coupon?.couponDetails?.couponCode
    ? order.coupon
    : undefined;
  const hasPreOrder =
    order?.isPreOrder || order?.products?.some((item) => item?.isPreOrder);
  const firstNote = order?.notes?.[0]?.message;
  const otherNotes = Math.max((order?.notes?.length ?? 0) - 1, 0);

  const rowTone =
    recentClick === order?.orderId
      ? "bg-brand-50"
      : "transition-colors group-hover/order:bg-gray-50";
  // A stacked card in a narrow list, a table row from 56rem of list width.
  const cell =
    "block min-w-0 @4xl:table-cell @4xl:px-3 @4xl:pt-2.5 @4xl:align-top";

  return (
    <>
    <tr
      className={`grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-2 gap-y-2.5 px-4 pt-3 @4xl:table-row ${rowTone}`}
    >
      {/* Order */}
      <td className={`${cell} order-1 @4xl:pl-4`}>
        <div className="flex flex-wrap items-center gap-x-2">
          <Link
            to={ROUTES.ORDERS.VIEW(order.orderId)}
            target="_blank"
            rel="noreferrer"
            onClick={() => setRecentClick(order?.orderId)}
            className="text-sm font-semibold whitespace-nowrap text-gray-900 tabular-nums hover:text-brand-600 hover:underline"
          >
            #{order?.orderId?.replace("GMK-", "")}
          </Link>
          {hasPreOrder ? (
            <span title="This order has pre-order items. Ship when stock arrives.">
              <Badge tone="info">Pre-order</Badge>
            </span>
          ) : null}
        </div>
        <p
          className="mt-0.5 text-xs whitespace-nowrap text-gray-500 tabular-nums"
          title={`Row ${index + 1}, ${new Date(order.createdAt).toISOString()}`}
        >
          {formatOrderDate(order.createdAt)}
        </p>
      </td>

      {/* Customer */}
      <td className={`${cell} order-4`}>
        <CustomerDetailsOnOrderTable
          order={order}
          refetch={refetch}
          setEditUserDetailsModal={setEditUserDetailsModal}
          handleFraudCheck={() => setIsFraudCheckModalOpen(true)}
        />
      </td>

      {/* Items */}
      <td className={`${cell} order-7 col-span-2 text-right @4xl:text-left`}>
        <button
          type="button"
          className="min-h-6 rounded text-left text-sm whitespace-nowrap text-gray-900 tabular-nums underline decoration-gray-300 underline-offset-4 hover:text-brand-600 hover:decoration-brand-600"
          onClick={() => setIsViewOrderItemsModalOpen(true)}
        >
          {order?.products?.length} item
          {order?.products?.length === 1 ? "" : "s"}
        </button>
        <p className="mt-0.5 text-xs text-gray-500 tabular-nums">
          {getTotalQuantity(order?.products)} pcs
        </p>
      </td>

      {/* Payment */}
      <td className={`${cell} order-5 col-span-2 text-right`}>
        <p className="text-sm font-semibold whitespace-nowrap text-gray-900 tabular-nums">
          ৳{formatNumber(order?.totalAmount)}
        </p>
        <p className="mt-0.5 text-xs whitespace-nowrap text-gray-500 tabular-nums">
          {order?.dueAmount > 0 ? (
            <>
              {order?.paidAmount > 0
                ? `Paid ${formatNumber(order.paidAmount)}, `
                : ""}
              <span className="font-medium text-red-700">
                Due {formatNumber(order?.dueAmount)}
              </span>
            </>
          ) : (
            <>Paid {formatNumber(order?.paidAmount)}</>
          )}
        </p>
      </td>

      {/* Courier and POS */}
      <td className={`${cell} order-6`}>
        {order.courierTracking ? (
          <Link
            to={
              order.courierTrackingUrl ||
              getCourierTrackingUrl(
                order?.bookedCourier,
                order.courierTracking,
                order.phoneNumber,
              )
            }
            target="_blank"
            onClick={() => setRecentClick(order?.orderId)}
            title={`Track ${order.courierTracking}`}
            className="block truncate text-sm text-gray-900 underline decoration-gray-300 underline-offset-4 hover:text-brand-600 hover:decoration-brand-600"
          >
            {order?.bookedCourier ? `${order.bookedCourier} ` : ""}
            <span className="tabular-nums">{order.courierTracking}</span>
          </Link>
        ) : (
          <p className="text-sm text-gray-500">Not booked</p>
        )}
        <p
          className="mt-0.5 truncate text-xs text-gray-500"
          title={`POS ID: ${order?.posOrderId || "N/A"}, serial: ${order?.posOrderSerialNo || "N/A"}`}
        >
          {order?.isSentToPos || order?.posOrderId ? (
            <>
              POS{" "}
              {[order?.posOrderId, order?.posOrderSerialNo]
                .filter(Boolean)
                .join(" / ") || "sent"}
              {order?.isSentToPos ? "" : " (not sent)"}
            </>
          ) : (
            "Not sent to POS"
          )}
        </p>
      </td>

      {/* Status and source */}
      <td className={`${cell} order-2 text-right @4xl:text-left`}>
        <StatusViewer status={order?.orderStatus} />
        <p className="mt-1 hidden max-w-40 truncate text-xs text-gray-500 @4xl:block">
          <span title={`Created from: ${order?.createdFrom || "-"}`}>
            {order?.createdFrom || "-"}
          </span>
          {" / "}
          <span title={`Customer source: ${order?.customerSource || "-"}`}>
            {order?.customerSource || "-"}
          </span>
        </p>
      </td>

      {/* Actions */}
      <td className={`${cell} order-3 text-right @4xl:pr-4`}>        <RowActionMenu
          label="Order actions"
          title={`Order #${order?.orderId?.replace("GMK-", "")}`}
          groups={[
            [
              {
                key: "confirm",
                label: "Confirm order",
                icon: <FiCheck />,
                hidden: order.orderStatus !== "Pending",
                onClick: () =>
                  handleSafeClick(() =>
                    handleUpdateOrderStatus({
                      status: "Confirmed",
                      message: "Order Confirmed",
                      orderId: order.orderId,
                      userId: order.userId?._id,
                      title: `Are you sure? you want to confirm order ${order.orderId}`,
                      type: "Confirm",
                    }),
                  ),
              },
              {
                key: "edit",
                label: "Edit order",
                icon: <FiEdit2 />,
                hidden: order.orderStatus !== "Pending",
                onClick: () =>
                  handleSafeClick(() => setIsUpdateOrderItemsModalOpen(true)),
              },
              {
                key: "pathao",
                label: "Book courier",
                icon: <FiTruck />,
                hidden: !(
                  order.orderStatus === "Pending" ||
                  order.orderStatus === "Confirmed"
                ),
                onClick: () =>
                  handleSafeClick(() => setIsBookingModalOpen(true)),
              },
              {
                key: "pos",
                label: "Send to POS",
                icon: <FiSend />,
                hidden: Boolean(order.isSentToPos || order.posOrderId),
                onClick: () =>
                  handleSafeClick(() => setIsOrderSentToPosModalOpen(true)),
              },
            ],
            [
              {
                key: "fraud",
                label: "Fraud check",
                icon: <FiShield />,
                onClick: () =>
                  handleSafeClick(() => setIsFraudCheckModalOpen(true)),
              },
              {
                key: "message",
                label: "Send message",
                icon: <FiMessageSquare />,
                onClick: () =>
                  handleSafeClick(() => setIsSendMessageModalOpen(true)),
              },
              {
                key: "note",
                label: "Add note",
                icon: <FiPlus />,
                onClick: () =>
                  handleSafeClick(() => setIsAddNoteModalOpen(true)),
              },
            ],
            [
              {
                key: "view",
                label: "View order details",
                icon: <FiEye />,
                to: ROUTES.ORDERS.VIEW(order.orderId),
                newTab: true,
                onClick: () =>
                  handleSafeClick(() => setRecentClick(order?.orderId)),
              },
              {
                key: "customer",
                label: "Customer profile",
                icon: <FiUser />,
                hidden: !order.userId?._id,
                to: order.userId?._id ? ROUTES.USERS.VIEW(order.userId._id) : undefined,
                newTab: true,
              },
              {
                key: "pdf",
                label: "Download PDF",
                icon: <FiDownload />,
                onClick: () => handleSafeClick(() => handleOrderCreation()),
              },
            ],
            [
              {
                key: "cancel",
                label: "Cancel order",
                icon: <FiX />,
                danger: true,
                hidden: order.orderStatus !== "Pending",
                onClick: () =>
                  handleSafeClick(() =>
                    handleUpdateOrderStatus({
                      status: "Cancelled",
                      message: "Order Cancelled",
                      orderId: order.orderId,
                      userId: order.userId?._id,
                      title: `Are you sure? you want to cancel order ${order.orderId}`,
                      type: "Cancel",
                    }),
                  ),
              },
            ],
          ]}
        />
      <Modal
        showModal={isViewOrderItemsModalOpen}
        setShowModal={setIsViewOrderItemsModalOpen}
      >
        <ViewOrderItemsModal
          orderDetails={order}
          handleClose={() => setIsViewOrderItemsModalOpen(false)}
        />
      </Modal>
      <Modal
        showModal={isFraudCheckModalOpen}
        setShowModal={setIsFraudCheckModalOpen}
      >
        <FraudCheckModal
          phoneNumber={order?.phoneNumber}
          handleClose={() => setIsFraudCheckModalOpen(false)}
        />
      </Modal>
      <Modal
        showModal={isBookingModalOpen}
        setShowModal={setIsBookingModalOpen}
      >
        <BookOrderOnCourierModal
          orderDetails={order}
          handleClose={() => setIsBookingModalOpen(false)}
        />
      </Modal>
      <Modal
        showModal={showAddDeliveryChargeModal}
        setShowModal={setShowAddDeliveryChargeModal}
      >
        <AdminAddOrderDeliveryChargeOrCostModal
          handleClose={() => setShowAddDeliveryChargeModal(false)}
          orderDetails={order}
          type="charge"
        />
      </Modal>
      <Modal
        showModal={showAddDeliveryCostModal}
        setShowModal={setShowAddDeliveryCostModal}
      >
        <AdminAddOrderDeliveryChargeOrCostModal
          handleClose={() => setShowAddDeliveryCostModal(false)}
          orderDetails={order}
          type="cost"
        />
      </Modal>
      <Modal
        showModal={editUserDetailsModal}
        setShowModal={setEditUserDetailsModal}
      >
        <AdminUpdateUserInformationModal
          handleClose={() => setEditUserDetailsModal(false)}
          orderDetails={order}
        />
      </Modal>
      <Modal
        showModal={isUpdateOrderItemsModalOpen}
        setShowModal={setIsUpdateOrderItemsModalOpen}
      >
        <UpdateOrderItemsModal
          handleClose={() => setIsUpdateOrderItemsModalOpen(false)}
          orderDetails={order}
        />
      </Modal>
      <Modal
        showModal={isAddNoteModalOpen}
        setShowModal={setIsAddNoteModalOpen}
      >
        <AddOrderNoteModal
          handleClose={() => setIsAddNoteModalOpen(false)}
          orderDetails={order}
        />
      </Modal>
      <Modal
        showModal={isSendMessageModalOpen}
        setShowModal={setIsSendMessageModalOpen}
      >
        <SendSingleSmsModal
          handleClose={() => setIsSendMessageModalOpen(false)}
          orderDetails={order}
        />
      </Modal>
      <Modal
        showModal={isOrderSentToPosModalOpen}
        setShowModal={setIsOrderSentToPosModalOpen}
      >
        <OrderSentToPosModal
          handleClose={() => setIsOrderSentToPosModalOpen(false)}
          orderDetails={order}
        />
      </Modal>
      </td>
    </tr>

    {/* Secondary line: history, address, money breakdown, notes */}
    <tr className={`block @4xl:table-row ${rowTone}`}>
      <td
        colSpan={7}
        className="block px-4 pt-2.5 pb-3 text-xs text-gray-500 @4xl:table-cell @4xl:px-0 @4xl:pt-2"
      >
        {/* Column shares match the header widths in OrdersList. */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-2.5 @lg:grid-cols-2 @4xl:grid-cols-[18%_27%_33%_22%] @4xl:gap-x-0 @4xl:[&>*]:px-3 @4xl:[&>*:first-child]:pl-4">
          <CustomerOrderHistory order={order} />
          <CustomerLocation order={order} refetch={refetch} />

          <div className="min-w-0 tabular-nums">
            <p className="flex flex-wrap items-center">
              Subtotal {formatNumber(order?.totalAmount - order?.deliveryCharge)}{" "}
              + delivery {formatNumber(order?.deliveryCharge)}
              <button
                onClick={() => setShowAddDeliveryChargeModal(true)}
                type="button"
                name="editButton"
                title="Edit delivery charge"
                aria-label="Edit delivery charge"
                className={rowIconClass}
              >
                <FiEdit2 />
              </button>
            </p>
            {userDetails?.role !== "biller" ? (
              <p className="flex flex-wrap items-center gap-x-2">
                <span title="Trade price of all items">
                  TP {formatNumber(Math.round(productPurchasePrice))}
                </span>
                <span className="inline-flex items-center">
                  Courier cost {formatNumber(order?.deliveryCost)}
                  <button
                    onClick={() => setShowAddDeliveryCostModal(true)}
                    type="button"
                    name="editButton"
                    title="Edit delivery cost"
                    aria-label="Edit delivery cost"
                    className={rowIconClass}
                  >
                    <FiEdit2 />
                  </button>
                </span>
                <span
                  className={profit >= 0 ? "text-emerald-700" : "text-red-700"}
                  title={
                    profitPercent !== null
                      ? `${profit.toFixed(2)} (${profitPercent.toFixed(1)}% on TP)`
                      : profit.toFixed(2)
                  }
                >
                  Profit {formatNumber(Math.round(profit))}
                  {profitPercent !== null
                    ? ` (${profitPercent.toFixed(1)}%)`
                    : ""}
                </span>
              </p>
            ) : null}
            {coupon ? (
              <p
                className="truncate"
                title={`Coupon ${coupon.couponDetails.couponCode}, by ${
                  coupon.couponCreatorDetails?.name || "-"
                }, ${coupon.paymentStatus || "-"}`}
              >
                Coupon{" "}
                <span className="font-medium text-gray-700">
                  {coupon.couponDetails.couponCode}
                </span>
                {coupon.discount !== undefined
                  ? ` −${formatNumber(coupon.discount)}`
                  : ""}
                {`, ${coupon.couponCreatorDetails?.name || "-"}`}
                {coupon.paymentStatus ? `, ${coupon.paymentStatus}` : ""}
              </p>
            ) : null}
          </div>

          <div className="min-w-0">
            {firstNote ? (
              <button
                type="button"
                className="line-clamp-2 rounded text-left text-gray-700 hover:text-brand-600"
                title={`${firstNote} (click to copy)`}
                onClick={() => copyToClipboard(firstNote, "Order Note")}
              >
                {firstNote}
              </button>
            ) : (
              <p>No note</p>
            )}
            <div className="flex flex-wrap items-center gap-x-3">
              {otherNotes ? (
                <Popover className="relative">
                  <PopoverButton className="rounded font-medium text-gray-700 hover:text-brand-600 hover:underline">
                    {otherNotes} more note{otherNotes === 1 ? "" : "s"}
                  </PopoverButton>
                  <PopoverPanel
                    anchor="bottom end"
                    className="z-[60] w-72 rounded-lg bg-surface p-3 shadow-popover [--anchor-gap:4px]"
                  >
                    <OrderNotesViewer notes={order?.notes} />
                  </PopoverPanel>
                </Popover>
              ) : null}
              <span
                className="whitespace-nowrap tabular-nums"
                title={new Date(order.updatedAt).toISOString()}
              >
                Updated {formatOrderDate(order.updatedAt)}
              </span>
            </div>
            <p className="mt-0.5 @4xl:hidden">
              Source: {order?.createdFrom || "-"} /{" "}
              {order?.customerSource || "-"}
            </p>
          </div>
        </div>
      </td>
    </tr>
    </>
  );
};

export default SingleOrderRow;

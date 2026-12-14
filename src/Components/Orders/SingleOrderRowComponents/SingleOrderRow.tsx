import {
  formatDate,
  formatNumber,
  formatTime,
} from "@/Components/utils/PriceCalculator";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { adminUpdateOrderStatusApi } from "@/services/adminOrdersServices";
import {
  AdminProduct,
  AdminSingleOrderDetails,
} from "@/Types/adminOrdersTypes";
import { Document, pdf } from "@react-pdf/renderer";
import { useMutation } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AiFillEdit, AiFillEye, AiOutlineCheck } from "react-icons/ai";
import {
  BiEdit,
  BiMessage,
  BiPlusCircle,
} from "react-icons/bi";
import { BsEye } from "react-icons/bs";
import { ImCross } from "react-icons/im";
import { IoBicycle } from "react-icons/io5";
import { FaUserCircle } from "react-icons/fa";
import { MdMobileFriendly, MdVerifiedUser } from "react-icons/md";
import { TbPdf } from "react-icons/tb";
import { Link } from "react-router-dom";
import { getCourierTrackingUrl } from "@/services/courierServices";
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
import CustomerDetailsOnOrderTable from "./CustomerDetailsOnOrderTable";
import OrderNotesViewer from "./OrderNotesViewer";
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
  const status = order?.orderStatus?.toLowerCase();
  const stripeColor =
    status === "pending"
      ? "bg-amber-400"
      : status === "cancelled"
        ? "bg-rose-500"
        : status === "returned"
          ? "bg-purple-500"
          : "bg-emerald-500";

  const profit =
    order.totalAmount - productPurchasePrice - order.deliveryCost;
  const profitPercent = productPurchasePrice
    ? (profit / productPurchasePrice) * 100
    : null;
  const hasCoupon = Boolean(order?.coupon?.couponDetails?.couponCode);
  const cell = "border-b border-gray-100 px-2 py-2.5 align-top text-xs";

  return (
    <tr
      key={order?._id}
      className={`group transition-colors ${
        recentClick === order?.orderId
          ? "bg-amber-50 outline-2 -outline-offset-2 outline-[#8a1538]"
          : index % 2 === 0
            ? "bg-white hover:bg-[#fcf3f5]"
            : "bg-slate-50/60 hover:bg-[#fcf3f5]"
      }`}
    >
      {/* No + status stripe */}
      <td className="relative border-b border-gray-100 py-2.5 pr-0.5 pl-2.5 align-top">
        <span
          className={`absolute inset-y-2 left-0 w-1 rounded-r-full ${stripeColor}`}
        />
        <span className="flex size-6 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-600">
          {index + 1}
        </span>
      </td>

      {/* Order details */}
      <td className={cell}>
        <div className="flex min-w-[150px] flex-col gap-1.5">
          <div>
            <p className="text-base leading-none font-extrabold whitespace-nowrap text-gray-900">
              #{order?.orderId?.replace("GMK-", "")}
            </p>
            <p
              className="mt-1 text-[11px] whitespace-nowrap text-gray-500"
              title={new Date(order.createdAt).toISOString()}
            >
              {formatDate(order.createdAt)} · {formatTime(order.createdAt)}
            </p>
          </div>
          {order?.isPreOrder ||
          order?.products?.some((item) => item?.isPreOrder) ? (
            <span
              title="This order has pre-order items — ship when stock arrives"
              className="inline-flex w-fit items-center gap-1 rounded-full border border-fuchsia-200 bg-fuchsia-50 px-2.5 py-0.5 text-[10px] font-bold tracking-wide whitespace-nowrap text-fuchsia-700 uppercase"
            >
              ⏳ Pre-Order
            </span>
          ) : null}
          <button
            className="flex w-fit cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-100 to-orange-100 px-3 py-1.5 font-semibold text-orange-800 ring-1 ring-orange-200 transition hover:from-amber-200 hover:to-orange-200"
            onClick={() => setIsViewOrderItemsModalOpen(true)}
          >
            <BsEye />
            {order?.products?.length} item
            {order?.products?.length === 1 ? "" : "s"}
            <span className="rounded-full bg-white/80 px-1.5 text-[10px]">
              {getTotalQuantity(order?.products)} pcs
            </span>
          </button>
          {userDetails?.role !== "biller" ? (
            <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-gray-100 bg-white text-center">
              <div className="px-1.5 py-1">
                <p className="text-[9px] font-semibold tracking-wide text-gray-400 uppercase">
                  TP
                </p>
                <p className="font-bold text-gray-800 tabular-nums">
                  {formatNumber(Math.round(productPurchasePrice))}
                </p>
              </div>
              <div className="border-x border-gray-100 px-1.5 py-1">
                <p className="flex items-center justify-center gap-0.5 text-[9px] font-semibold tracking-wide text-gray-400 uppercase">
                  Cost
                  <button
                    onClick={() => setShowAddDeliveryCostModal(true)}
                    type="button"
                    name="editButton"
                    aria-label="Edit delivery cost"
                    className="cursor-pointer rounded text-gray-400 hover:text-[#8a1538]"
                  >
                    <AiFillEdit className="text-[11px]" />
                  </button>
                </p>
                <p className="font-bold text-gray-800 tabular-nums">
                  {formatNumber(order?.deliveryCost)}
                </p>
              </div>
              <div
                className={`px-1.5 py-1 ${profit >= 0 ? "bg-emerald-50/60" : "bg-rose-50/60"}`}
              >
                <p className="text-[9px] font-semibold tracking-wide text-gray-400 uppercase">
                  Profit
                </p>
                <p
                  className={`font-bold tabular-nums ${profit >= 0 ? "text-emerald-700" : "text-rose-600"}`}
                  title={
                    profitPercent !== null
                      ? `${profit.toFixed(2)} (${profitPercent.toFixed(1)}% on TP)`
                      : profit.toFixed(2)
                  }
                >
                  {formatNumber(Math.round(profit))}
                </p>
                {profitPercent !== null ? (
                  <p
                    className={`text-[9px] font-semibold ${profit >= 0 ? "text-emerald-600" : "text-rose-500"}`}
                  >
                    {profitPercent.toFixed(1)}%
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            ""
          )}
        </div>
      </td>

      {/* Customer */}
      <td className={cell}>
        <CustomerDetailsOnOrderTable
          order={order}
          refetch={refetch}
          setEditUserDetailsModal={setEditUserDetailsModal}
          handleFraudCheck={() => setIsFraudCheckModalOpen(true)}
        />
      </td>

      {/* Notes */}
      <td className={`${cell} hidden w-[160px] max-w-[180px] xl:table-cell`}>
        <OrderNotesViewer notes={order?.notes} />
      </td>

      {/* Total */}
      <td className={cell}>
        <div className="min-w-[130px] overflow-hidden rounded-xl border border-gray-100 bg-white">
          <div className="space-y-1 px-2.5 py-2">
            <div className="flex items-center justify-between gap-2 text-gray-500">
              <span>Subtotal</span>
              <span className="font-semibold text-gray-800 tabular-nums">
                {formatNumber(order?.totalAmount - order?.deliveryCharge)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-gray-500">
              <span className="flex items-center gap-1">
                Delivery
                <button
                  onClick={() => setShowAddDeliveryChargeModal(true)}
                  type="button"
                  name="editButton"
                  aria-label="Edit delivery charge"
                  className="cursor-pointer rounded text-gray-400 hover:text-[#8a1538]"
                >
                  <AiFillEdit className="text-xs" />
                </button>
              </span>
              <span className="font-semibold text-gray-800 tabular-nums">
                + {formatNumber(order?.deliveryCharge)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-dashed border-gray-200 pt-1">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="text-sm font-extrabold text-indigo-600 tabular-nums">
                ৳{formatNumber(order?.totalAmount)}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 border-t border-gray-100 text-center">
            <div className="bg-emerald-50/70 px-2 py-1.5">
              <p className="text-[9px] font-semibold tracking-wide text-emerald-600/80 uppercase">
                Paid
              </p>
              <p className="font-bold text-emerald-700 tabular-nums">
                {formatNumber(order?.paidAmount)}
              </p>
            </div>
            <div
              className={`px-2 py-1.5 ${order?.dueAmount > 0 ? "bg-rose-50" : "bg-gray-50"}`}
            >
              <p
                className={`text-[9px] font-semibold tracking-wide uppercase ${order?.dueAmount > 0 ? "text-rose-500" : "text-gray-400"}`}
              >
                Due
              </p>
              <p
                className={`font-bold tabular-nums ${order?.dueAmount > 0 ? "blink text-rose-600" : "text-gray-500"}`}
              >
                {formatNumber(order?.dueAmount)}
              </p>
            </div>
          </div>
          {hasCoupon ? (
            <div
              className="border-t border-dashed border-violet-200 bg-violet-50/60 px-2 py-1"
              title={`Coupon ${order?.coupon?.couponDetails?.couponCode} · by ${
                order?.coupon?.couponCreatorDetails?.name || "—"
              } · ${order?.coupon?.paymentStatus || "—"}`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="truncate font-mono text-[11px] font-bold text-violet-700">
                  🏷 {order?.coupon?.couponDetails?.couponCode}
                </span>
                {order?.coupon?.discount !== undefined ? (
                  <span className="shrink-0 text-[10px] font-semibold text-violet-600 tabular-nums">
                    −{formatNumber(order?.coupon?.discount)}
                  </span>
                ) : null}
              </div>
              <p className="truncate text-[10px] text-violet-500">
                {order?.coupon?.couponCreatorDetails?.name || "—"}
                {order?.coupon?.paymentStatus
                  ? ` · ${order?.coupon?.paymentStatus}`
                  : ""}
              </p>
            </div>
          ) : null}
        </div>
      </td>

      {/* POS */}
      <td className={cell}>
        <div className="flex min-w-[115px] flex-col gap-1.5">
          <div className="rounded-lg border border-gray-100 bg-white px-2 py-1.5">
            <p className="text-[9px] font-semibold tracking-wide text-gray-400 uppercase">
              POS ID
            </p>
            <p
              className={`truncate font-semibold ${order?.posOrderId ? "text-blue-700" : "text-gray-400"}`}
              title={order?.posOrderId || "N/A"}
            >
              {order?.posOrderId || "Not converted"}
            </p>
            <p
              className="truncate text-[11px] text-purple-600"
              title={order?.posOrderSerialNo || "N/A"}
            >
              # {order?.posOrderSerialNo || "N/A"}
            </p>
          </div>
          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ring-1 ${
              order?.isSentToPos
                ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                : "bg-rose-50 text-rose-700 ring-rose-200"
            }`}
          >
            <span
              className={`size-1.5 rounded-full ${order?.isSentToPos ? "bg-emerald-500" : "bg-rose-500"}`}
            />
            {order?.isSentToPos ? "Sent to POS" : "Not sent"}
          </span>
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
              className="inline-flex w-fit items-center gap-1 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-2.5 py-1 font-semibold text-white shadow-sm transition hover:shadow-md"
            >
              <IoBicycle /> {order.courierTracking}
              {order?.bookedCourier ? (
                <span className="text-[9px] font-medium uppercase opacity-80">
                  {order.bookedCourier}
                </span>
              ) : null}
            </Link>
          ) : (
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-gray-500">
              📦 No tracking
            </span>
          )}
        </div>
      </td>

      {/* Status + source */}
      <td className={`${cell} text-center`}>
        <div className="mb-1">
          <StatusViewer status={order?.orderStatus} />
        </div>
        <p
          className="text-[10px] whitespace-nowrap text-gray-500"
          title={new Date(order.updatedAt).toISOString()}
        >
          {formatDate(order.updatedAt)} · {formatTime(order.updatedAt)}
        </p>
        <div className="mt-1.5 flex flex-col items-center gap-1">
          <span
            title="Created from"
            className="inline-flex max-w-full truncate rounded-full bg-indigo-50 px-2 py-px text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-100"
          >
            {order?.createdFrom || "-"}
          </span>
          <span
            title="Customer source"
            className="inline-flex max-w-full truncate rounded-full bg-emerald-50 px-2 py-px text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-100"
          >
            {order?.customerSource || "-"}
          </span>
        </div>
      </td>

      {/* Actions */}
      <td className={`${cell} text-center`}>
        <RowActionMenu
          label="Order actions"
          title={`Order #${order?.orderId?.replace("GMK-", "")}`}
          groups={[
            [
              {
                key: "confirm",
                label: "Confirm Order",
                icon: <AiOutlineCheck />,
                tone: "green",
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
                label: "Edit Order",
                icon: <BiEdit />,
                tone: "blue",
                hidden: order.orderStatus !== "Pending",
                onClick: () =>
                  handleSafeClick(() => setIsUpdateOrderItemsModalOpen(true)),
              },
              {
                key: "pathao",
                label: "Book On Courier",
                icon: <IoBicycle />,
                tone: "sky",
                hidden: !(
                  order.orderStatus === "Pending" ||
                  order.orderStatus === "Confirmed"
                ),
                onClick: () =>
                  handleSafeClick(() => setIsBookingModalOpen(true)),
              },
              {
                key: "pos",
                label: "Send To POS",
                icon: <MdMobileFriendly />,
                tone: "brand",
                hidden: Boolean(order.isSentToPos || order.posOrderId),
                onClick: () =>
                  handleSafeClick(() => setIsOrderSentToPosModalOpen(true)),
              },
            ],
            [
              {
                key: "fraud",
                label: "Fraud Check",
                icon: <MdVerifiedUser />,
                tone: "indigo",
                onClick: () =>
                  handleSafeClick(() => setIsFraudCheckModalOpen(true)),
              },
              {
                key: "message",
                label: "Send Message",
                icon: <BiMessage />,
                tone: "violet",
                onClick: () =>
                  handleSafeClick(() => setIsSendMessageModalOpen(true)),
              },
              {
                key: "note",
                label: "Add Note",
                icon: <BiPlusCircle />,
                tone: "amber",
                onClick: () =>
                  handleSafeClick(() => setIsAddNoteModalOpen(true)),
              },
            ],
            [
              {
                key: "view",
                label: "View Order Details",
                icon: <AiFillEye />,
                tone: "slate",
                to: ROUTES.ORDERS.VIEW(order.orderId),
                newTab: true,
                onClick: () =>
                  handleSafeClick(() => setRecentClick(order?.orderId)),
              },
              {
                key: "customer",
                label: "Customer Profile",
                icon: <FaUserCircle />,
                tone: "slate",
                hidden: !order.userId?._id,
                to: order.userId?._id ? ROUTES.USERS.VIEW(order.userId._id) : undefined,
                newTab: true,
              },
              {
                key: "pdf",
                label: "Download PDF",
                icon: <TbPdf />,
                tone: "slate",
                onClick: () => handleSafeClick(() => handleOrderCreation()),
              },
            ],
            [
              {
                key: "cancel",
                label: "Cancel Order",
                icon: <ImCross className="text-[11px]" />,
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
      </td>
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
    </tr>
  );
};

export default SingleOrderRow;

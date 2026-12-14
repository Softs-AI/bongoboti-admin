import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { Option, orderStatusList } from "@/Components/utils/filterOptionData";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import {
  AdminNote,
  AdminSingleOrderDetails,
  AdminTrackingHistory,
} from "@/Types/adminOrdersTypes";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { AWS_IMAGE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import {
  adminGetOrdersDetailsApi,
  adminRemoveOrderProductChargeApi,
  adminUpdateDeliveryAddressApi,
  adminUpdateOrderStatusApi,
} from "@/services/adminOrdersServices";
import { Document, pdf } from "@react-pdf/renderer";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiEdit2,
  FiFileText,
  FiMapPin,
  FiMessageSquare,
  FiPackage,
  FiRefreshCw,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import UpdateOrderItemsModal from "../Orders/UpdateOrderItemsModal";
import AddOrderNoteModal from "../ReusableComponents/AddOrderNoteModal";
import AdminAddOrderDeliveryChargeOrCostModal from "../ReusableComponents/AdminAddOrderDeliveryChargeOrCostModal";
import AdminAddOrderTrackingIdModal from "../ReusableComponents/AdminAddOrderTrackingIdModal";
import CheckoutOrOrderedProducts from "../ReusableComponents/CheckoutOrOrderedProducts/CheckoutOrOrderedProducts";
import Modal from "../ReusableComponents/Modal/Modal";
import SinglePage from "../ReusableComponents/PDF/SinglePage";
import { deleteModal } from "../utils/commonModal";
import {
  Card,
  InfoRow,
  MetaChip,
  MoneyRow,
  StatusBadge,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
} from "./OrderDetailsUI";
import { tryPathaoAccessToken } from "@/services/pathaoToken";
import CourierBookingPart from "./CourierBookingPart";
import {
  formatOrderDate,
  formatShortDate,
  money,
} from "./orderDetailsHelpers";

interface Props {
  orderId: string;
}

const SingleOrderDetailsOverview = ({ orderId }: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [newStatus, setNewStatus] = useState<string | undefined>("");
  const [showAddTrackingModal, setShowAddTrackingModal] =
    useState<boolean>(false);
  const [showAddDeliveryChargeModal, setShowAddDeliveryChargeModal] =
    useState<boolean>(false);
  const [showAddDeliveryCostModal, setShowAddDeliveryCostModal] =
    useState<boolean>(false);
  const [showAddNoteModal, setShowAddNoteModal] = useState<boolean>(false);
  const [deliveryAddress, setDeliveryAddress] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [pathaoOrderDetails, setPathaoOrderDetails] = useState<any>();
  const [isOrderDetailsLoading, setIsOrderDetailsLoading] =
    useState<boolean>(true);
  const [isUpdateOrderItemsModalOpen, setIsUpdateOrderItemsModalOpen] =
    useState<boolean>(false);

  const { api, getKey } = adminGetOrdersDetailsApi(orderId);
  const {
    data: orderDetails,
    isLoading,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    onSuccess(data) {
      setIsOrderDetailsLoading(false);
      setNewStatus(data?.result?.orderStatus);
      // Only Pathao parcels can be looked up on Pathao; orders booked before
      // `bookedCourier` existed were all Pathao, so an empty value still tries.
      const bookedCourier = data?.result?.bookedCourier;
      if (
        data?.result?.courierTracking &&
        (!bookedCourier || bookedCourier === "Pathao")
      ) {
        handleGetPathaoOrderInfo(data?.result?.courierTracking);
      }
    },
    onError() {
      setIsOrderDetailsLoading(false);
    },
  });

  const order = orderDetails?.result;

  const { api: updateOrderStatusApi } = adminUpdateOrderStatusApi();

  const { mutateAsync: updateOrderStatusMutateAsync } = useMutation(
    updateOrderStatusApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );

  const handleGetPathaoOrderInfo = async (id: string) => {
    try {
      const resp = await axios.post(`${BASE_URL_ADMIN}/pathao/order-status`, {
        access_token: await tryPathaoAccessToken(),
        trackingId: id,
      });
      setPathaoOrderDetails(resp?.data?.result);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (pathaoOrderDetails && orderDetails) {
      handleUpdateStatusAuto();
    }
  }, [pathaoOrderDetails, orderDetails]);

  const handleUpdateStatusAuto = () => {
    const excludedStatuses: string[] = [
      "Delivered",
      "Delivery Failed",
      "Cancelled",
      "Refund Request",
      "Refund Request Accepted",
      "Refunded",
    ];

    if (
      pathaoOrderDetails?.order_status === "Delivered" &&
      !excludedStatuses.includes(orderDetails?.result?.orderStatus!)
    ) {
      const data = {
        orderId: orderDetails?.result?.orderId,
        message: `Order Delivered Successfully`,
        newStatus: "Delivered",
        userId: orderDetails?.result?.userId?._id,
      };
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
      );
    } else {
      console.log("not yet delivered");
    }
  };

  const handleUpdateOrderStatus = () => {
    const data = {
      orderId: orderDetails?.result?.orderId,
      message: `Order status updated to ${newStatus}`,
      newStatus: newStatus,
      userId: orderDetails?.result?.userId?._id,
    };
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
    );
  };

  const { api: updateOrderAddressApi } = adminUpdateDeliveryAddressApi();

  const { mutateAsync: updateOrderAddressMutateAsync } = useMutation(
    updateOrderAddressApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );

  const handleUpdateOrderDeliveryAddress = () => {
    const data = {
      orderId: orderDetails?.result?.orderId,
      deliveryAddress: deliveryAddress,
      name: userName,
      phoneNumber: phoneNumber,
      userId: orderDetails?.result?.userId,
    };
    toast.promise(
      updateOrderAddressMutateAsync(data),
      {
        success: "Delivery address updated Successful",
        error: "Error updating address",
        loading: "Updating order delivery address",
      },
      {
        id: "update-order-delivery-address",
      }
    );
  };

  const { api: removeProductApi } = adminRemoveOrderProductChargeApi();

  const { mutateAsync: removeProductMutateAsync } = useMutation(
    removeProductApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );

  const handleDeleteProduct = (id: string) => {
    const data = {
      orderId: orderDetails?.result?.orderId,
      userId: orderDetails?.result?.userId?._id,
      productId: id,
    };

    deleteModal("Product", () =>
      toast.promise(
        removeProductMutateAsync(data),
        {
          success: "Product Removed Successful",
          error: "Error removing product",
          loading: "Removing product from order",
        },
        {
          id: "remove-product-from-order",
        }
      )
    );
  };

  useEffect(() => {
    if (orderDetails) {
      setUserName(orderDetails?.result?.name);
      setPhoneNumber(orderDetails?.result?.phoneNumber);
      setDeliveryAddress(orderDetails?.result?.deliveryAddress);
    }
  }, [orderDetails]);

  const generateSixDigitOrderId = (type?: string) => {
    const prefix = orderId?.split("-")[0] || "GMK";
    const startingNumber = Number(orderId?.replace(`${prefix}-`, ""));
    let number =
      type === "next"
        ? (startingNumber + 1).toString()
        : (startingNumber - 1).toString();
    while (number.length < 6) {
      number = "0" + number;
    }
    return `${prefix}-${number}`;
  };

  const handleOrderCreation = async (order?: AdminSingleOrderDetails) => {
    const blob = await pdf(
      <Document>
        <SinglePage orderDetails={order} userDetails={userDetails} />
      </Document>
    ).toBlob();

    const url = URL.createObjectURL(blob);
    window.open(url);
  };

  const isAddressDirty = !(
    order?.name === userName &&
    order?.phoneNumber === phoneNumber &&
    order?.deliveryAddress === deliveryAddress
  );

  return (
    <div className="pb-6">
      {!isLoading && !isOrderDetailsLoading ? (
        <>
          {order ? (
            <div className="flex flex-col gap-3">
              {/* ------------------------------- header ------------------------------- */}
              <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Link
                      to={ROUTES.ORDERS.HOME}
                      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition hover:border-[#8a1538]/40 hover:bg-[#8a1538]/5 hover:text-[#8a1538]"
                      title="Back to orders"
                    >
                      <FiArrowLeft />
                    </Link>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-base font-bold text-gray-900 md:text-lg">
                          Order #{order.orderId}
                        </h1>
                        <StatusBadge status={order.orderStatus} />
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <MetaChip icon={<FiClock className="size-3" />}>
                          {formatOrderDate(order.createdAt)}
                        </MetaChip>
                        <MetaChip icon={<FiCreditCard className="size-3" />}>
                          {order.paymentMethod || "N/A"}
                        </MetaChip>
                        {order.customerSource ? (
                          <MetaChip>{order.customerSource}</MetaChip>
                        ) : null}
                        {order.courierTracking ? (
                          <MetaChip icon={<FiTruck className="size-3" />}>
                            {order.courierTracking}
                          </MetaChip>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={ROUTES.ORDERS.VIEW(
                        generateSixDigitOrderId("previous")
                      )}
                      onClick={() => setIsOrderDetailsLoading(true)}
                      className={secondaryButtonClass}
                    >
                      <FiChevronLeft /> Prev
                    </Link>
                    <Link
                      to={ROUTES.ORDERS.VIEW(generateSixDigitOrderId("next"))}
                      onClick={() => setIsOrderDetailsLoading(true)}
                      className={secondaryButtonClass}
                    >
                      Next <FiChevronRight />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleOrderCreation(order)}
                      className={secondaryButtonClass}
                    >
                      <FiFileText /> Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsUpdateOrderItemsModalOpen(true)}
                      className={primaryButtonClass}
                    >
                      <FiEdit2 /> Edit Products
                    </button>
                  </div>
                </div>
              </div>

              {/* -------------------------------- body -------------------------------- */}
              <div className="grid grid-cols-12 gap-3">
                <div className="col-span-12 flex flex-col gap-3 xl:col-span-8">
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <OrderSummaryCard orderDetails={order} />
                    <DeliveryInformationPart orderDetails={order} />
                  </div>

                  <CourierBookingPart orderDetails={order} />

                  <Card
                    title={`Products (${order.products?.length ?? 0})`}
                    icon={<FiPackage className="size-3.5" />}
                    action={
                      <button
                        type="button"
                        onClick={() => setIsUpdateOrderItemsModalOpen(true)}
                        className={secondaryButtonClass}
                      >
                        <FiEdit2 /> Edit
                      </button>
                    }
                    bodyClassName="p-0"
                  >
                    <CheckoutOrOrderedProducts
                      handleDeleteProduct={handleDeleteProduct}
                      products={order.products}
                      status={order.orderStatus ?? ""}
                    />
                  </Card>
                </div>

                {/* ------------------------------ sidebar ------------------------------ */}
                <div className="col-span-12 flex flex-col gap-3 xl:col-span-4">
                  <Card
                    title="Order Status"
                    icon={<FiRefreshCw className="size-3.5" />}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="relative">
                        <select
                          className={selectClass}
                          name="orderStatus"
                          onChange={(e) => setNewStatus(e.target.value)}
                          value={newStatus}
                        >
                          {orderStatusList?.map(
                            (option: Option, index: number) => {
                              //@ts-ignore
                              const currentStatus: Option =
                                orderStatusList?.find(
                                  (option: Option) =>
                                    option.value ===
                                    orderDetails?.result?.orderStatus
                                );
                              const currentIndex =
                                orderStatusList.indexOf(currentStatus);

                              return (
                                <option
                                  disabled={index < currentIndex}
                                  key={option.value}
                                  value={option.value}
                                  label={option.label}
                                />
                              );
                            }
                          )}
                        </select>
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-gray-400">
                          ▼
                        </span>
                      </div>
                      <button
                        className={primaryButtonClass}
                        onClick={() => handleUpdateOrderStatus()}
                        disabled={order.orderStatus === newStatus}
                      >
                        Update Status
                      </button>

                      <div className="mt-1 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                        <span className="text-[11px] font-medium text-gray-500">
                          {order.bookedCourier || "Courier"} status
                        </span>
                        {pathaoOrderDetails?.order_status ? (
                          <StatusBadge
                            status={pathaoOrderDetails.order_status}
                            size="sm"
                          />
                        ) : (
                          <span className="text-[11px] text-gray-400">
                            {order.courierTracking ? "Booked" : "Not booked"}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>

                  <Card
                    title="Customer & Address"
                    icon={<FiMapPin className="size-3.5" />}
                  >
                    <div className="flex flex-col gap-2">
                      <div>
                        <label
                          htmlFor="name"
                          className="mb-1 block text-[11px] font-medium text-gray-600"
                        >
                          Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="phone"
                          className="mb-1 block text-[11px] font-medium text-gray-600"
                        >
                          Phone Number
                        </label>
                        <input
                          type="phone"
                          id="phone"
                          name="phone"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className={inputClass}
                          onKeyDown={(e) => {
                            if (
                              !/[\d\b]/.test(e.key) &&
                              !["ArrowLeft", "ArrowRight", "Backspace"].includes(
                                e.key
                              )
                            ) {
                              e.preventDefault();
                            }
                          }}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="deliveryAddress"
                          className="mb-1 block text-[11px] font-medium text-gray-600"
                        >
                          Delivery Address
                        </label>
                        <textarea
                          id="deliveryAddress"
                          name="deliveryAddress"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          className={`${inputClass} h-20 resize-none`}
                        />
                      </div>
                      <button
                        className={primaryButtonClass}
                        onClick={() => handleUpdateOrderDeliveryAddress()}
                        disabled={!isAddressDirty}
                      >
                        Save Changes
                      </button>
                    </div>
                  </Card>

                  <Card
                    title="Charges"
                    icon={<FiDollarSign className="size-3.5" />}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                        <div>
                          <p className="text-[11px] text-gray-500">
                            Customer pays
                          </p>
                          <p className="text-sm font-bold text-gray-800">
                            {money(order.deliveryCharge)}
                          </p>
                        </div>
                        <button
                          className={secondaryButtonClass}
                          onClick={() => setShowAddDeliveryChargeModal(true)}
                        >
                          {order.deliveryCharge ? "Edit" : "Add"}
                        </button>
                      </div>
                      <div className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                        <div>
                          <p className="text-[11px] text-gray-500">
                            Our delivery cost
                          </p>
                          <p className="text-sm font-bold text-gray-800">
                            {money(order.deliveryCost)}
                          </p>
                        </div>
                        <button
                          className={secondaryButtonClass}
                          onClick={() => setShowAddDeliveryCostModal(true)}
                        >
                          {order.deliveryCost ? "Edit" : "Add"}
                        </button>
                      </div>
                    </div>
                  </Card>

                  <Card
                    title="Tracking"
                    icon={<FiTruck className="size-3.5" />}
                    action={
                      <button
                        className={secondaryButtonClass}
                        onClick={() => setShowAddTrackingModal(true)}
                      >
                        {order.courierTracking ? "Edit" : "Add"}
                      </button>
                    }
                  >
                    {order.courierTracking ? (
                      <p className="rounded-lg bg-gray-50 px-3 py-2 font-mono text-xs font-semibold text-gray-800">
                        {order.courierTracking}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-400 italic">
                        No tracking id added yet.
                      </p>
                    )}
                  </Card>

                  <NotesCard
                    notes={order.notes}
                    onAdd={() => setShowAddNoteModal(true)}
                  />

                  <TrackingHistoryCard history={order.trackingHistory} />

                  <UserInformationPart userDetails={order.userId} />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
              <span className="flex size-16 items-center justify-center rounded-full bg-rose-50 text-2xl text-rose-500">
                <FiPackage />
              </span>
              <p className="text-lg font-bold text-gray-800">
                No order found with id {orderId}
              </p>
              <p className="text-xs text-gray-500">
                Check the order number, or jump to the neighbouring orders.
              </p>
              <div className="mt-2 flex items-center justify-center gap-3">
                <Link
                  to={ROUTES.ORDERS.VIEW(generateSixDigitOrderId("previous"))}
                  onClick={() => setIsOrderDetailsLoading(true)}
                  className={secondaryButtonClass}
                >
                  <FiChevronLeft /> Previous Order
                </Link>
                <Link
                  to={ROUTES.ORDERS.VIEW(generateSixDigitOrderId("next"))}
                  onClick={() => setIsOrderDetailsLoading(true)}
                  className={secondaryButtonClass}
                >
                  Next Order <FiChevronRight />
                </Link>
                <Link to={ROUTES.ORDERS.HOME} className={primaryButtonClass}>
                  All Orders
                </Link>
              </div>
            </div>
          )}
        </>
      ) : (
        <SpinnerLoader />
      )}

      <Modal
        showModal={showAddTrackingModal}
        setShowModal={setShowAddTrackingModal}
      >
        <AdminAddOrderTrackingIdModal
          handleClose={() => setShowAddTrackingModal(false)}
          orderDetails={orderDetails?.result}
        />
      </Modal>
      <Modal
        showModal={showAddDeliveryChargeModal}
        setShowModal={setShowAddDeliveryChargeModal}
      >
        <AdminAddOrderDeliveryChargeOrCostModal
          handleClose={() => setShowAddDeliveryChargeModal(false)}
          orderDetails={orderDetails?.result}
          type="charge"
        />
      </Modal>
      <Modal
        showModal={showAddDeliveryCostModal}
        setShowModal={setShowAddDeliveryCostModal}
      >
        <AdminAddOrderDeliveryChargeOrCostModal
          handleClose={() => setShowAddDeliveryCostModal(false)}
          orderDetails={orderDetails?.result}
          type="cost"
        />
      </Modal>
      <Modal showModal={showAddNoteModal} setShowModal={setShowAddNoteModal}>
        <AddOrderNoteModal
          handleClose={() => setShowAddNoteModal(false)}
          orderDetails={orderDetails?.result}
        />
      </Modal>
      <Modal
        showModal={isUpdateOrderItemsModalOpen}
        setShowModal={setIsUpdateOrderItemsModalOpen}
      >
        <UpdateOrderItemsModal
          handleClose={() => setIsUpdateOrderItemsModalOpen(false)}
          orderDetails={orderDetails?.result}
        />
      </Modal>
    </div>
  );
};

export default SingleOrderDetailsOverview;

/* -------------------------------------------------------------------------- */
/*                                 sub cards                                  */
/* -------------------------------------------------------------------------- */

const OrderSummaryCard = ({
  orderDetails,
}: {
  orderDetails?: AdminSingleOrderDetails;
}) => (
  <Card title="Payment Summary" icon={<FiDollarSign className="size-3.5" />}>
    <div className="divide-y divide-gray-100">
      <div className="pb-1">
        <MoneyRow
          label="Product Price"
          value={money(orderDetails?.productPrice)}
          sign="+"
        />
        <MoneyRow
          label="Discount"
          value={money(orderDetails?.discount)}
          sign="-"
          tone="negative"
        />
        <MoneyRow
          label="Coupon Discount"
          value={money(orderDetails?.couponDiscount)}
          sign="-"
          tone="negative"
        />
        {orderDetails?.offerDiscount ? (
          <MoneyRow
            label={`Offer Discount${
              orderDetails.offerLabel ? ` (${orderDetails.offerLabel})` : ""
            }`}
            value={money(orderDetails.offerDiscount)}
            sign="-"
            tone="negative"
          />
        ) : null}
        {orderDetails?.referralDiscount ? (
          <MoneyRow
            label={`Referral Discount (${orderDetails.referralCode})`}
            value={money(orderDetails.referralDiscount)}
            sign="-"
            tone="negative"
          />
        ) : null}
        {orderDetails?.pointsRedeemed ? (
          <MoneyRow
            label={`Points Redeemed (${orderDetails.pointsRedeemed} pts)`}
            value={money(orderDetails.pointsRedeemed)}
            sign="-"
            tone="negative"
          />
        ) : null}
        <MoneyRow
          label="Admin Discount"
          value={money(orderDetails?.adminDiscount ?? 0)}
          sign="-"
          tone="negative"
        />
        <MoneyRow
          label="Delivery Charge"
          value={money(orderDetails?.deliveryCharge)}
          sign="+"
        />
      </div>
      <div className="py-1">
        <MoneyRow
          label="Total Amount"
          value={money(orderDetails?.totalAmount)}
          strong
        />
        <MoneyRow
          label="Paid Amount"
          value={money(orderDetails?.paidAmount)}
          sign="-"
          tone="positive"
        />
      </div>
      <div className="mt-1 flex items-center justify-between rounded-lg bg-[#8a1538]/8 px-3 py-2">
        <span className="text-xs font-semibold text-gray-700">Due Amount</span>
        <span className="text-base font-bold text-[#8a1538]">
          {money(orderDetails?.dueAmount)}
        </span>
      </div>
    </div>
  </Card>
);

const DeliveryInformationPart = ({
  orderDetails,
}: {
  orderDetails?: AdminSingleOrderDetails;
}) => {
  return (
    <Card title="Delivery Information" icon={<FiMapPin className="size-3.5" />}>
      <div className="divide-y divide-gray-100">
        <InfoRow label="Name" value={orderDetails?.name} />
        <InfoRow
          label="Phone"
          value={
            orderDetails?.phoneNumber ? (
              <a
                href={`tel:${orderDetails.phoneNumber}`}
                className="text-[#8a1538] hover:underline"
              >
                {orderDetails.phoneNumber}
              </a>
            ) : undefined
          }
        />
        <InfoRow label="Email" value={orderDetails?.email} />
        <InfoRow label="Division" value={orderDetails?.division} />
        <InfoRow label="District" value={orderDetails?.district} />
        <InfoRow label="Delivery" value={orderDetails?.delivery} />
        <InfoRow label="Address" value={orderDetails?.deliveryAddress} />
        <InfoRow label="Payment Method" value={orderDetails?.paymentMethod} />
        <InfoRow label="Note" value={orderDetails?.notes?.[0]?.message} />
      </div>
    </Card>
  );
};

const NotesCard = ({
  notes,
  onAdd,
}: {
  notes?: AdminNote[];
  onAdd: () => void;
}) => {
  const visibleNotes = notes?.filter((note) => note.message) ?? [];

  return (
    <Card
      title="Notes"
      icon={<FiMessageSquare className="size-3.5" />}
      action={
        <button type="button" onClick={onAdd} className={secondaryButtonClass}>
          Add
        </button>
      }
    >
      {visibleNotes.length ? (
        <div className="flex flex-col gap-2">
          {visibleNotes.map((note) => (
            <div
              key={note._id}
              className="rounded-lg border border-gray-100 bg-gray-50 p-2.5"
            >
              <p className="text-xs text-gray-800">{note.message}</p>
              <div className="mt-1 flex items-center justify-between text-[10px] text-gray-400">
                <span className="font-medium text-gray-500">{note.name}</span>
                <span>{formatShortDate(note.time)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400 italic">No notes on this order.</p>
      )}
    </Card>
  );
};

const TrackingHistoryCard = ({
  history,
}: {
  history?: AdminTrackingHistory[];
}) => {
  if (!history?.length) return null;

  return (
    <Card title="Order Timeline" icon={<FiClock className="size-3.5" />}>
      <ol className="relative flex flex-col gap-3 border-l border-gray-200 pl-4">
        {[...history].reverse().map((entry, index) => (
          <li key={entry._id} className="relative">
            <span
              className={`absolute top-1 -left-[21px] size-2.5 rounded-full ring-2 ring-white ${
                index === 0 ? "bg-[#8a1538]" : "bg-gray-300"
              }`}
            />
            <p
              className={`text-xs ${
                index === 0 ? "font-semibold text-gray-800" : "text-gray-600"
              }`}
            >
              {entry.message}
            </p>
            <p className="text-[10px] text-gray-400">
              {formatShortDate(entry.time)}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
};

const UserInformationPart = ({
  userDetails,
}: {
  userDetails?: AdminSingleUserDetails;
}) => {
  if (!userDetails) {
    return (
      <Card title="Customer Account" icon={<FiUser className="size-3.5" />}>
        <p className="text-xs text-gray-400 italic">
          Order created without logging in — guest checkout.
        </p>
      </Card>
    );
  }

  const stats = [
    {
      label: "Total",
      value: userDetails.totalOrderCount,
      className: "bg-gray-50 text-gray-800",
    },
    {
      label: "Pending",
      value: userDetails.totalPendingOrderCount,
      className: "bg-amber-50 text-amber-700",
    },
    {
      label: "Completed",
      value: userDetails.totalCompletedOrderCount,
      className: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Cancelled",
      value: userDetails.totalCanceledOrderCount,
      className: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <Card title="Customer Account" icon={<FiUser className="size-3.5" />}>
      <div className="flex items-center gap-3">
        <img
          src={
            userDetails?.profilePicture
              ? userDetails.profilePicture.includes("http")
                ? userDetails.profilePicture
                : `${AWS_IMAGE_URL}/${userDetails.profilePicture}`
              : "https://png.pngtree.com/element_our/20190604/ourmid/pngtree-user-avatar-boy-image_1482937.jpg"
          }
          alt={userDetails?.name}
          className="size-12 rounded-full object-cover ring-2 ring-[#8a1538]/20"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-800">
            {userDetails?.name}
          </p>
          <p className="truncate text-[11px] text-gray-500">
            {userDetails?.mobileNumber}
          </p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-lg px-1 py-1.5 text-center ${stat.className}`}
          >
            <p className="text-sm font-bold">{stat.value ?? 0}</p>
            <p className="text-[9px] font-medium tracking-wide uppercase opacity-80">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 divide-y divide-gray-100">
        <InfoRow label="Email" value={userDetails?.email} />
        <InfoRow label="Division" value={userDetails?.division} />
        <InfoRow label="Address" value={userDetails?.deliveryAddress} />
      </div>
    </Card>
  );
};

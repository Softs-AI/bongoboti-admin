import {
  Button,
  buttonClass,
  EmptyState,
  IconButton,
  PageHeader,
  Panel,
  Skeleton,
} from "@/Components/ui";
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
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiFileText,
  FiPackage,
  FiPhone,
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
  FieldLabel,
  InfoRow,
  MoneyRow,
  StatusBadge,
  inputClass,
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

  // Pathao can say "Delivered" before the shop does. It is offered as a button:
  // opening an order must never change it.
  const canMarkDelivered =
    pathaoOrderDetails?.order_status === "Delivered" &&
    Boolean(order?.orderStatus) &&
    ![
      "Delivered",
      "Delivery Failed",
      "Cancelled",
      "Refund Request",
      "Refund Request Accepted",
      "Refunded",
    ].includes(order?.orderStatus ?? "");

  const handleMarkDelivered = () => {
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

  const neighbourLinks = (
    <div className="flex">
      <Link
        to={ROUTES.ORDERS.VIEW(generateSixDigitOrderId("previous"))}
        onClick={() => setIsOrderDetailsLoading(true)}
        className={buttonClass("secondary", "md", "rounded-r-none px-2.5")}
        aria-label="Previous order"
        title="Previous order"
      >
        <FiChevronLeft aria-hidden />
      </Link>
      <Link
        to={ROUTES.ORDERS.VIEW(generateSixDigitOrderId("next"))}
        onClick={() => setIsOrderDetailsLoading(true)}
        className={buttonClass(
          "secondary",
          "md",
          "-ml-px rounded-l-none px-2.5",
        )}
        aria-label="Next order"
        title="Next order"
      >
        <FiChevronRight aria-hidden />
      </Link>
    </div>
  );

  return (
    <div>
      {!isLoading && !isOrderDetailsLoading ? (
        <>
          {order ? (
            <>
              <PageHeader
                back={{ to: ROUTES.ORDERS.HOME, label: "Orders" }}
                title={
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    Order #{order.orderId}
                    <StatusBadge status={order.orderStatus} />
                  </span>
                }
                description={[
                  formatOrderDate(order.createdAt),
                  order.paymentMethod || "Payment method N/A",
                  order.customerSource ? `from ${order.customerSource}` : "",
                ]
                  .filter(Boolean)
                  .join(", ")}
                actions={
                  <>
                    {neighbourLinks}
                    <Button
                      icon={<FiFileText aria-hidden />}
                      onClick={() => handleOrderCreation(order)}
                    >
                      Invoice
                    </Button>
                    <Button
                      icon={<FiEdit2 aria-hidden />}
                      onClick={() => setIsUpdateOrderItemsModalOpen(true)}
                    >
                      Edit products
                    </Button>
                  </>
                }
              />

              <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                <div className="flex min-w-0 flex-col gap-4">
                  {/* Status and courier: what has to happen next */}
                  <Panel>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
                      <div className="min-w-0">
                        <FieldLabel htmlFor="orderStatus">
                          Order status
                        </FieldLabel>
                        <div className="flex gap-2">
                          <div className="relative min-w-0 flex-1">
                            <select
                              id="orderStatus"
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
                            <FiChevronDown
                              aria-hidden
                              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-400"
                            />
                          </div>
                          <Button
                            variant={
                              order.orderStatus === newStatus
                                ? "secondary"
                                : "primary"
                            }
                            onClick={() => handleUpdateOrderStatus()}
                            disabled={order.orderStatus === newStatus}
                          >
                            Update status
                          </Button>
                        </div>
                        <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                          {order.bookedCourier || "Courier"} status
                          {pathaoOrderDetails?.order_status ? (
                            <StatusBadge
                              status={pathaoOrderDetails.order_status}
                            />
                          ) : (
                            <span className="text-gray-700">
                              {order.courierTracking ? "Booked" : "Not booked"}
                            </span>
                          )}
                          {canMarkDelivered ? (
                            <Button size="sm" onClick={handleMarkDelivered}>
                              Mark as delivered
                            </Button>
                          ) : null}
                        </p>
                      </div>

                      <div className="border-t border-line pt-5 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                        <CourierBookingPart
                          orderDetails={order}
                          onEditTracking={() => setShowAddTrackingModal(true)}
                        />
                      </div>
                    </div>
                  </Panel>

                  <Panel
                    title={`Products (${order.products?.length ?? 0})`}
                    flush
                    className="overflow-hidden"
                  >
                    <CheckoutOrOrderedProducts
                      handleDeleteProduct={handleDeleteProduct}
                      products={order.products}
                      status={order.orderStatus ?? ""}
                    />
                  </Panel>

                  <PaymentPanel
                    orderDetails={order}
                    onEditCharge={() => setShowAddDeliveryChargeModal(true)}
                    onEditCost={() => setShowAddDeliveryCostModal(true)}
                  />

                  <TimelinePanel history={order.trackingHistory} />
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                  <Panel
                    title="Customer and address"
                    actions={
                      order.phoneNumber ? (
                        <a
                          href={`tel:${order.phoneNumber}`}
                          className={buttonClass("secondary", "sm")}
                        >
                          <FiPhone aria-hidden /> Call
                        </a>
                      ) : undefined
                    }
                  >
                    <div className="flex flex-col gap-3">
                      <div>
                        <FieldLabel htmlFor="name">Name</FieldLabel>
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
                        <FieldLabel htmlFor="phone">Phone number</FieldLabel>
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
                        <FieldLabel htmlFor="deliveryAddress">
                          Delivery address
                        </FieldLabel>
                        <textarea
                          id="deliveryAddress"
                          name="deliveryAddress"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          className={`${inputClass} h-20! resize-y py-2`}
                        />
                      </div>
                      {isAddressDirty ? (
                        <Button
                          variant="primary"
                          onClick={() => handleUpdateOrderDeliveryAddress()}
                        >
                          Save changes
                        </Button>
                      ) : null}
                    </div>
                    <dl className="mt-3 border-t border-line pt-2">
                      <InfoRow label="Email" value={order.email} />
                      <InfoRow label="Division" value={order.division} />
                      <InfoRow label="District" value={order.district} />
                      <InfoRow label="Delivery" value={order.delivery} />
                    </dl>
                  </Panel>

                  <NotesPanel
                    notes={order.notes}
                    onAdd={() => setShowAddNoteModal(true)}
                  />

                  <CustomerAccountPanel userDetails={order.userId} />
                </div>
              </div>
            </>
          ) : (
            <>
              <PageHeader
                back={{ to: ROUTES.ORDERS.HOME, label: "Orders" }}
                title="Order details"
              />
              <Panel>
                <EmptyState
                  icon={<FiPackage />}
                  title={`No order found with ID ${orderId}`}
                  message="Check the order number, or open the order before or after it."
                  action={
                    <div className="flex flex-wrap justify-center gap-2">
                      {neighbourLinks}
                      <Link
                        to={ROUTES.ORDERS.HOME}
                        className={buttonClass("primary")}
                      >
                        All orders
                      </Link>
                    </div>
                  }
                />
              </Panel>
            </>
          )}
        </>
      ) : (
        <OrderDetailsSkeleton />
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

const OrderDetailsSkeleton = () => (
  <div role="status" aria-label="Loading order">
    <Skeleton className="mb-2 h-3 w-16" />
    <Skeleton className="mb-6 h-7 w-56" />
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-36 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
      <Skeleton className="h-96 rounded-lg" />
    </div>
  </div>
);

const PaymentPanel = ({
  orderDetails,
  onEditCharge,
  onEditCost,
}: {
  orderDetails?: AdminSingleOrderDetails;
  onEditCharge: () => void;
  onEditCost: () => void;
}) => {
  const isDue = Number(orderDetails?.dueAmount) > 0;

  return (
    <Panel title="Payment">
      <dl>
        <MoneyRow
          label="Product price"
          value={money(orderDetails?.productPrice)}
        />
        <MoneyRow
          label="Discount"
          value={money(orderDetails?.discount)}
          sign="-"
        />
        <MoneyRow
          label="Coupon discount"
          value={money(orderDetails?.couponDiscount)}
          sign="-"
        />
        {orderDetails?.offerDiscount ? (
          <MoneyRow
            label={`Offer discount${
              orderDetails.offerLabel ? ` (${orderDetails.offerLabel})` : ""
            }`}
            value={money(orderDetails.offerDiscount)}
            sign="-"
          />
        ) : null}
        {orderDetails?.referralDiscount ? (
          <MoneyRow
            label={`Referral discount (${orderDetails.referralCode})`}
            value={money(orderDetails.referralDiscount)}
            sign="-"
          />
        ) : null}
        {orderDetails?.pointsRedeemed ? (
          <MoneyRow
            label={`Points redeemed (${orderDetails.pointsRedeemed} pts)`}
            value={money(orderDetails.pointsRedeemed)}
            sign="-"
          />
        ) : null}
        <MoneyRow
          label="Admin discount"
          value={money(orderDetails?.adminDiscount ?? 0)}
          sign="-"
        />
        <MoneyRow
          label="Delivery charge"
          value={money(orderDetails?.deliveryCharge)}
          action={
            <IconButton label="Edit delivery charge" onClick={onEditCharge}>
              <FiEdit2 className="size-3.5" />
            </IconButton>
          }
        />
        <div className="my-2 border-t border-line" />
        <MoneyRow
          label="Total"
          value={money(orderDetails?.totalAmount)}
          strong
        />
        <MoneyRow
          label="Paid"
          value={money(orderDetails?.paidAmount)}
          sign="-"
        />
        <div
          className={`mt-1 flex items-baseline justify-between gap-4 border-t border-line pt-3 font-semibold ${
            isDue ? "text-red-700" : "text-gray-900"
          }`}
        >
          <dt className="text-sm">Due</dt>
          <dd className="text-lg tabular-nums">
            {money(orderDetails?.dueAmount)}
          </dd>
        </div>
      </dl>
      <dl className="mt-3 border-t border-line pt-2">
        <MoneyRow
          label="Our delivery cost"
          value={money(orderDetails?.deliveryCost)}
          action={
            <IconButton label="Edit our delivery cost" onClick={onEditCost}>
              <FiEdit2 className="size-3.5" />
            </IconButton>
          }
        />
      </dl>
    </Panel>
  );
};

const NotesPanel = ({
  notes,
  onAdd,
}: {
  notes?: AdminNote[];
  onAdd: () => void;
}) => {
  const visibleNotes = notes?.filter((note) => note.message) ?? [];

  return (
    <Panel
      title="Notes"
      actions={
        <Button size="sm" onClick={onAdd}>
          Add note
        </Button>
      }
    >
      {visibleNotes.length ? (
        <ul className="m-0 list-none divide-y divide-line">
          {visibleNotes.map((note) => (
            <li key={note._id} className="mb-0 py-2.5 first:pt-0 last:pb-0">
              <p className="text-sm break-words whitespace-pre-wrap text-gray-900">
                {note.message}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {note.name}, {formatShortDate(note.time)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500">No notes on this order.</p>
      )}
    </Panel>
  );
};

const TimelinePanel = ({
  history,
}: {
  history?: AdminTrackingHistory[];
}) => {
  if (!history?.length) return null;

  return (
    <Panel title="Timeline">
      <ol className="relative m-0 flex list-none flex-col gap-4 border-l border-line pl-4">
        {[...history].reverse().map((entry, index) => (
          <li key={entry._id} className="relative mb-0">
            <span
              aria-hidden
              className={`absolute top-1.5 -left-[20.5px] size-2 rounded-full ring-4 ring-white ${
                index === 0 ? "bg-brand-600" : "bg-gray-300"
              }`}
            />
            <p
              className={`text-sm ${
                index === 0 ? "font-medium text-gray-900" : "text-gray-700"
              }`}
            >
              {entry.message}
            </p>
            <p className="text-xs text-gray-500">
              {formatShortDate(entry.time)}
            </p>
          </li>
        ))}
      </ol>
    </Panel>
  );
};

const CustomerAccountPanel = ({
  userDetails,
}: {
  userDetails?: AdminSingleUserDetails;
}) => {
  if (!userDetails) {
    return (
      <Panel title="Customer account">
        <p className="text-sm text-gray-500">
          Guest checkout. This order has no account.
        </p>
      </Panel>
    );
  }

  const stats = [
    { label: "Orders", value: userDetails.totalOrderCount },
    { label: "Pending", value: userDetails.totalPendingOrderCount },
    { label: "Completed", value: userDetails.totalCompletedOrderCount },
    { label: "Cancelled", value: userDetails.totalCanceledOrderCount },
  ];

  return (
    <Panel
      title="Customer account"
      actions={
        userDetails._id ? (
          <Link
            to={ROUTES.USERS.VIEW(userDetails._id)}
            className={buttonClass("secondary", "sm")}
          >
            Open profile
          </Link>
        ) : undefined
      }
    >
      <div className="flex items-center gap-3">
        <img
          src={
            userDetails?.profilePicture
              ? userDetails.profilePicture.includes("http")
                ? userDetails.profilePicture
                : `${AWS_IMAGE_URL}/${userDetails.profilePicture}`
              : "https://png.pngtree.com/element_our/20190604/ourmid/pngtree-user-avatar-boy-image_1482937.jpg"
          }
          alt=""
          className="size-9 rounded-full object-cover"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-gray-900">
            {userDetails?.name}
          </p>
          <p className="truncate text-xs text-gray-500 tabular-nums">
            {userDetails?.mobileNumber}
          </p>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-4 gap-2 border-y border-line py-3">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse">
            <dt className="text-xs text-gray-500">{stat.label}</dt>
            <dd className="text-sm font-semibold text-gray-900 tabular-nums">
              {stat.value ?? 0}
            </dd>
          </div>
        ))}
      </dl>

      <dl className="mt-2">
        <InfoRow label="Email" value={userDetails?.email} />
        <InfoRow label="Division" value={userDetails?.division} />
        <InfoRow label="Address" value={userDetails?.deliveryAddress} />
      </dl>
    </Panel>
  );
};

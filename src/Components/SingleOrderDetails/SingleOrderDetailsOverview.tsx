import { ROUTES } from "@/Routes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  adminGetOrdersDetailsApi,
  adminUpdateOrderStatusApi,
} from "@/services/adminOrdersServices";
import { tryPathaoAccessToken } from "@/services/pathaoToken";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiFileText,
  FiPackage,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import OrderDialogs, {
  OrderDialogKind,
} from "../Orders/SingleOrderRowComponents/OrderDialogs";
import { useOrderActions } from "../Orders/SingleOrderRowComponents/useOrderActions";
import CheckoutOrOrderedProducts from "../ReusableComponents/CheckoutOrOrderedProducts/CheckoutOrOrderedProducts";
import {
  Button,
  buttonClass,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  Skeleton,
  StatusBadge,
} from "../ui";
import OrderCustomerPanel from "./OrderCustomerPanel";
import {
  NotesPanel,
  PaymentPanel,
  TimelinePanel,
} from "./OrderInfoPanels";
import OrderStatusPanel from "./OrderStatusPanel";
import { formatOrderDate, getNeighbourOrderId } from "./orderDetailsHelpers";

/** Statuses after which a delivered parcel changes nothing. */
const CLOSED_STATUSES = [
  "Delivered",
  "Delivery Failed",
  "Cancelled",
  "Refund Request",
  "Refund Request Accepted",
  "Refunded",
];
const READY_TO_BOOK = ["Confirmed", "Payment Received", "Packaging"];

const SingleOrderDetailsOverview = ({ orderId }: { orderId: string }) => {
  const [draftStatus, setDraftStatus] = useState<string>();
  const [courierStatus, setCourierStatus] = useState<string>();
  const [dialog, setDialog] = useState<OrderDialogKind>();

  const loadPathaoStatus = async (trackingId: string) => {
    try {
      const { data } = await axios.post(
        `${BASE_URL_ADMIN}/pathao/order-status`,
        { access_token: await tryPathaoAccessToken(), trackingId },
      );
      setCourierStatus(data?.result?.order_status);
    } catch (error) {
      console.log(error);
    }
  };

  const { api, getKey } = adminGetOrdersDetailsApi(orderId);
  const { data, isLoading, error, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    onSuccess(response) {
      setDraftStatus(undefined);
      // Only Pathao parcels can be looked up on Pathao; orders booked before
      // `bookedCourier` existed were all Pathao, so an empty value still tries.
      const { bookedCourier, courierTracking } = response?.result ?? {};
      if (courierTracking && (!bookedCourier || bookedCourier === "Pathao"))
        loadPathaoStatus(courierTracking);
    },
  });
  const order = data?.result;
  const actions = useOrderActions(refetch);

  const { api: updateOrderStatusApi } = adminUpdateOrderStatusApi();
  const { mutateAsync: updateStatusMutateAsync, isLoading: isUpdatingStatus } =
    useMutation(updateOrderStatusApi, { onSuccess: () => refetch() });

  const updateStatus = (newStatus: string, message: string) =>
    toast.promise(
      updateStatusMutateAsync({
        orderId: order?.orderId,
        message,
        newStatus,
        userId: order?.userId?._id,
      }),
      {
        success: "Order status updated",
        error: "The status could not be updated",
        loading: "Updating order status",
      },
      { id: "update-order-status" },
    );

  const neighbourLinks = (
    <div className="flex">
      <Link
        to={ROUTES.ORDERS.VIEW(getNeighbourOrderId(orderId, -1))}
        className={buttonClass("secondary", "md", "rounded-r-none px-2.5")}
        aria-label="Previous order"
        title="Previous order"
      >
        <FiChevronLeft aria-hidden />
      </Link>
      <Link
        to={ROUTES.ORDERS.VIEW(getNeighbourOrderId(orderId, 1))}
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

  if (isLoading) return <OrderDetailsSkeleton orderId={orderId} />;

  if (!order) {
    const status = (error as { response?: { status?: number } } | null)
      ?.response?.status;
    // The server answers an unknown order with a 4xx; anything else is a fault.
    const hasFailed = Boolean(error) && !(status && status < 500);
    return (
      <div>
        <PageHeader
          title="Order details"
        />
        <Panel>
          {hasFailed ? (
            <ErrorState
              message={`Order ${orderId} could not be loaded.`}
              onRetry={() => refetch()}
            />
          ) : (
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
          )}
        </Panel>
      </div>
    );
  }

  // Pathao can say "Delivered" before the shop does. It is offered as a button:
  // opening an order must never change it.
  const canMarkDelivered =
    courierStatus === "Delivered" &&
    Boolean(order.orderStatus) &&
    !CLOSED_STATUSES.includes(order.orderStatus);

  const nextStep = canMarkDelivered
    ? {
        label: "Mark as delivered",
        onClick: () => updateStatus("Delivered", "Order Delivered Successfully"),
      }
    : order.orderStatus === "Pending"
      ? {
          label: "Confirm order",
          onClick: () => actions.updateStatus(order, "Confirmed"),
        }
      : READY_TO_BOOK.includes(order.orderStatus) && !order.courierTracking
        ? { label: "Book courier", onClick: () => setDialog("booking") }
        : undefined;

  const status = draftStatus ?? order.orderStatus ?? "";

  return (
    <div>
      <PageHeader
        title={`Order #${order.orderId}`}
        status={<StatusBadge status={order.orderStatus || "Unknown"} />}
        description={[
          formatOrderDate(order.createdAt),
          order.paymentMethod || "Payment method not set",
          order.customerSource && order.customerSource !== "not-found"
            ? `from ${order.customerSource}` : "",
        ]
          .filter(Boolean)
          .join(", ")}
        actions={
          <>
            {neighbourLinks}
            <Button
              icon={<FiFileText aria-hidden />}
              onClick={() => actions.openInvoice(order)}
            >
              Invoice
            </Button>
            <Button
              icon={<FiEdit2 aria-hidden />}
              onClick={() => setDialog("edit")}
            >
              Edit products
            </Button>
            {nextStep ? (
              <Button
                variant="primary"
                onClick={nextStep.onClick}
                loading={canMarkDelivered && isUpdatingStatus}
              >
                {nextStep.label}
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <OrderStatusPanel
            order={order}
            status={status}
            onStatusChange={setDraftStatus}
            onUpdateStatus={() =>
              updateStatus(status, `Order status updated to ${status}`)
            }
            isUpdating={isUpdatingStatus}
            courierStatus={courierStatus}
            onOpen={setDialog}
          />
          <Panel
            title={`Products (${order.products?.length ?? 0})`}
            flush
            className="overflow-hidden"
          >
            <CheckoutOrOrderedProducts products={order.products} />
          </Panel>
          <div
            className={`grid grid-cols-1 items-start gap-5 ${
              order.trackingHistory?.length ? "lg:grid-cols-2" : ""
            }`}
          >
            <PaymentPanel
              order={order}
              onEditCharge={() => setDialog("charge")}
              onEditCost={() => setDialog("cost")}
            />
            <TimelinePanel history={order.trackingHistory} />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <OrderCustomerPanel order={order} onSaved={() => refetch()} />
          <NotesPanel notes={order.notes} onAdd={() => setDialog("note")} />
        </div>
      </div>

      <OrderDialogs
        kind={dialog}
        order={order}
        onClose={() => setDialog(undefined)}
      />
    </div>
  );
};

export default SingleOrderDetailsOverview;

const OrderDetailsSkeleton = ({ orderId }: { orderId?: string }) => (
  <div role="status" aria-label="Loading order">
    <PageHeader
      title={orderId ? `Order #${orderId}` : "Order details"}
    />
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex flex-col gap-5">
        <Skeleton className="h-36 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
      <Skeleton className="h-96 rounded-lg" />
    </div>
  </div>
);

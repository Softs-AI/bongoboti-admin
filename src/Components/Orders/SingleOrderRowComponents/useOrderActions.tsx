import { confirmationModal } from "@/Components/utils/commonModal";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { adminUpdateOrderStatusApi } from "@/services/adminOrdersServices";
import {
  adminSuspendUserApi,
  adminSuspendUserIPApi,
} from "@/services/adminUsersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { Document, pdf } from "@react-pdf/renderer";
import { useMutation } from "@tanstack/react-query";
import { useContext } from "react";
import toast from "react-hot-toast";
import SinglePage from "../../ReusableComponents/PDF/SinglePage";

/** Order and customer actions of the orders list; one set for all rows. */
export const useOrderActions = (refetch: () => void) => {
  const { userDetails }: ContextDataType = useContext(DataContext);

  const { api: updateOrderStatusApi } = adminUpdateOrderStatusApi();
  const { mutateAsync: updateOrderStatusMutateAsync } = useMutation(
    updateOrderStatusApi,
    { onSuccess: () => refetch() },
  );

  const { api: blockUserPhoneApi } = adminSuspendUserApi();
  const { mutateAsync: blockPhoneMutateAsync } = useMutation(
    blockUserPhoneApi,
    { onSuccess: () => refetch() },
  );

  const { api: blockUserIpApi } = adminSuspendUserIPApi();
  const { mutateAsync: blockIpMutateAsync } = useMutation(blockUserIpApi, {
    onSuccess: () => refetch(),
  });

  const updateStatus = (
    order: AdminSingleOrderDetails,
    status: "Confirmed" | "Cancelled",
  ) => {
    const isCancel = status === "Cancelled";
    confirmationModal(
      `${isCancel ? "Cancel" : "Confirm"} order ${order.orderId}?`,
      isCancel ? "Cancel" : "Confirm",
      () =>
        toast.promise(
          updateOrderStatusMutateAsync({
            orderId: order.orderId,
            message: isCancel ? "Order Cancelled" : "Order Confirmed",
            newStatus: status,
            userId: order.userId?._id,
          }),
          {
            success: isCancel ? "Order cancelled" : "Order confirmed",
            error: "The status could not be updated",
            loading: "Updating order status",
          },
          { id: "update-order-status" },
        ),
    );
  };

  const togglePhoneBlock = (order: AdminSingleOrderDetails) => {
    const isSuspended = !order?.userId?.isSuspended;
    confirmationModal(
      isSuspended
        ? `Block ${order.phoneNumber}?`
        : `Unblock ${order.phoneNumber}?`,
      "user",
      () =>
        toast.promise(
          blockPhoneMutateAsync({ id: order?.userId?._id, isSuspended }),
          {
            success: isSuspended ? "Customer blocked" : "Customer unblocked",
            error: isSuspended
              ? "The customer could not be blocked"
              : "The customer could not be unblocked",
            loading: isSuspended ? "Blocking customer" : "Unblocking customer",
          },
          { id: "suspend-user" },
        ),
    );
  };

  const toggleIpBlock = (order: AdminSingleOrderDetails) => {
    const isSuspended = !order?.userId?.suspendedIpAddress;
    confirmationModal(
      isSuspended
        ? "Block this customer's IP address?"
        : "Unblock this customer's IP address?",
      "user",
      () =>
        toast.promise(
          blockIpMutateAsync({ id: order?.userId?._id, isSuspended }),
          {
            success: isSuspended ? "IP address blocked" : "IP address unblocked",
            error: isSuspended
              ? "The IP address could not be blocked"
              : "The IP address could not be unblocked",
            loading: isSuspended
              ? "Blocking IP address"
              : "Unblocking IP address",
          },
          { id: "suspend-user-ip" },
        ),
    );
  };

  /** One PDF with a page per order, in a new tab. */
  const openInvoices = async (orders: AdminSingleOrderDetails[]) => {
    const blob = await pdf(
      <Document>
        {orders.map((order) => (
          <SinglePage
            key={order.orderId}
            orderDetails={order}
            userDetails={userDetails}
          />
        ))}
      </Document>,
    ).toBlob();
    window.open(URL.createObjectURL(blob));
  };

  return {
    /** Billers don't see trade price, courier cost or profit. */
    canSeeCosts: userDetails?.role !== "biller",
    updateStatus,
    togglePhoneBlock,
    toggleIpBlock,
    openInvoice: (order: AdminSingleOrderDetails) => openInvoices([order]),
    openInvoices,
  };
};

export type OrderActions = ReturnType<typeof useOrderActions>;

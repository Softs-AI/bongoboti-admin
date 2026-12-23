import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderTrackingApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, { FormActions, FormField } from "./AdminFormModal";
import { getFieldClass } from "./formFieldStyles";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const AdminAddOrderTrackingIdModal = ({ handleClose, orderDetails }: Props) => {
  const queryClient = useQueryClient();
  const [trackingId, setTrackingId] = useState<string>("");
  const { api: updateOrderTrackingApi } = adminAddOrderTrackingApi();

  const { mutateAsync: updateOrderTrackingMutateAsync, isLoading } = useMutation(
    updateOrderTrackingApi,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        handleClose();
      },
    }
  );

  const handleUpdateOrderTrackingId = () => {
    const data = {
      orderId: orderDetails?.orderId,
      trackingId: trackingId,
      userId: orderDetails?.userId?._id,
    };
    toast.promise(
      updateOrderTrackingMutateAsync(data),
      {
        success: "Tracking Id updated Successful",
        error: "Error updating tracking Id",
        loading: "Updating order tracking id",
      },
      {
        id: "update-order-tracking",
      }
    );
  };

  useEffect(() => {
    if (orderDetails) {
      setTrackingId(orderDetails?.courierTracking);
    }
  }, [orderDetails]);

  const handleCancel = () => {
    handleClose();
    setTrackingId("");
  };

  return (
    <AdminFormModal
      title="Tracking ID"
      subtitle={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      maxWidth="max-w-md"
      onClose={handleCancel}
      footer={
        <FormActions
          onCancel={handleCancel}
          onSave={handleUpdateOrderTrackingId}
          isSaving={isLoading}
          saveLabel="Save tracking ID"
        />
      }
    >
      <FormField label="Courier tracking ID">
        <input
          autoFocus
          type="text"
          className={getFieldClass(false, "px-3")}
          onChange={(e) => setTrackingId(e.target.value)}
          value={trackingId}
        />
      </FormField>
    </AdminFormModal>
  );
};

export default AdminAddOrderTrackingIdModal;

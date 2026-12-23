import { FormDialog, FormSection, TextField } from "@/Components/ui";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderTrackingApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const AdminAddOrderTrackingIdModal = ({ handleClose, orderDetails }: Props) => {
  const queryClient = useQueryClient();
  const [trackingId, setTrackingId] = useState(orderDetails?.courierTracking);
  const { api: updateOrderTrackingApi } = adminAddOrderTrackingApi();

  const { mutateAsync: updateOrderTrackingMutateAsync, isLoading } =
    useMutation(updateOrderTrackingApi, {
      onSuccess: () => {
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        handleClose();
      },
    });

  const handleUpdateOrderTrackingId = () => {
    toast.promise(
      updateOrderTrackingMutateAsync({
        orderId: orderDetails?.orderId,
        trackingId,
        userId: orderDetails?.userId?._id,
      }),
      {
        success: "Tracking ID updated",
        error: "The tracking ID could not be updated",
        loading: "Updating tracking ID",
      },
      { id: "update-order-tracking" },
    );
  };

  return (
    <FormDialog
      open
      onClose={handleClose}
      size="sm"
      title="Tracking ID"
      description={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      submitLabel="Save tracking ID"
      onSubmit={handleUpdateOrderTrackingId}
      saving={isLoading}
    >
      <FormSection>
        <TextField
          label="Courier tracking ID"
          autoFocus
          value={trackingId ?? ""}
          onChange={(event) => setTrackingId(event.target.value)}
        />
      </FormSection>
    </FormDialog>
  );
};

export default AdminAddOrderTrackingIdModal;

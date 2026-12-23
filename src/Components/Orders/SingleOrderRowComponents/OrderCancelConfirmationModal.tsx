import { Button, Dialog, SelectField, TextAreaField } from "@/Components/ui";
import { OrderCancelReasons } from "@/Components/utils/filterOptionData";
import { DataContext } from "@/Context/DataProvider";
import { adminUpdateOrderStatusApi } from "@/services/adminOrdersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useMutation } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";

const OrderCancelConfirmationModal = ({
  orderDetails,
  handleClose,
  refetch,
}: {
  orderDetails: AdminSingleOrderDetails;
  handleClose: () => void;
  refetch: () => void;
}) => {
  const { userDetails } = useContext(DataContext);
  const [cancelReason, setCancelReason] = useState("Fake_Customer");
  const [description, setDescription] = useState("");

  const { api: updateOrderStatusApi } = adminUpdateOrderStatusApi();
  const { mutateAsync: updateOrderStatusMutateAsync, isLoading } = useMutation(
    updateOrderStatusApi,
    {
      onSuccess: () => {
        refetch();
        handleClose();
      },
    },
  );

  const handleCancelOrder = () => {
    const data = {
      orderId: orderDetails?.orderId,
      message: "Order Cancelled",
      newStatus: "Cancelled",
      userId: orderDetails.userId._id,
      cancelReason,
      description,
      name: userDetails?.name,
    };
    toast.promise(
      updateOrderStatusMutateAsync(data),
      {
        success: "Order cancelled",
        error: "The order could not be cancelled",
        loading: "Cancelling order",
      },
      { id: "update-order-status" },
    );
  };

  return (
    <Dialog
      open
      dismissible={false}
      onClose={handleClose}
      title="Cancel order"
      description={orderDetails?.orderId}
      footer={
        <>
          <Button onClick={handleClose}>Keep order</Button>
          <Button
            variant="danger"
            onClick={handleCancelOrder}
            disabled={!cancelReason || !description}
            loading={isLoading}
          >
            Cancel order
          </Button>
        </>
      }
    >
      <div className="grid gap-5">
        <SelectField
          label="Reason"
          required
          value={cancelReason}
          onChange={(event) => setCancelReason(event.target.value)}
          options={OrderCancelReasons}
        />
        <TextAreaField
          label="Description"
          required
          rows={4}
          placeholder="What happened with this order?"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
    </Dialog>
  );
};

export default OrderCancelConfirmationModal;

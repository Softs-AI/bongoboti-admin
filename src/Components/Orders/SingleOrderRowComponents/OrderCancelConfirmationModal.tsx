import { adminUpdateOrderStatusApi } from "@/services/adminOrdersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useMutation } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";

import { DataContext } from "@/Context/DataProvider";
import AdminFormModal, {
  FormField,
} from "@/Components/ReusableComponents/AdminFormModal";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import { Button } from "@/Components/ui";
import AdminCustomDropdown from "@/Components/ReusableComponents/AdminCustomDropdown";
import { OrderCancelReasons } from "@/Components/utils/filterOptionData";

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
    }
  );
  const handleUpdateOrderStatus = () => {
    const data = {
      orderId: orderDetails?.orderId,
      message: "Order Cancelled",
      newStatus: "Cancelled",
      userId: orderDetails.userId._id,
      cancelReason: cancelReason,
      description: description ?? "",
      name: userDetails?.name,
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
  return (
    <AdminFormModal
      title="Cancel order"
      subtitle={orderDetails?.orderId}
      maxWidth="max-w-lg"
      onClose={handleClose}
      footer={
        <>
          <Button onClick={handleClose}>Keep order</Button>
          <Button
            variant="danger"
            onClick={handleUpdateOrderStatus}
            disabled={!cancelReason?.length || !description?.length}
            loading={isLoading}
          >
            Cancel order
          </Button>
        </>
      }
    >
      <div>
      <AdminCustomDropdown
        label="Reason"
        name="brandSlug"
        handleChange={(e) => setCancelReason(e.target.value)}
        handleBlur={() => console.log("")}
        value={cancelReason}
        options={OrderCancelReasons}
        placeHolder="Select Reason"
        isRequired={true}
        isTouched={false}
        error={"dd"}
      />
        <FormField label="Description" required>
          <textarea
            className={getFieldClass(false, "h-28 px-3 py-2")}
            name="details"
            onChange={(e) => setDescription(e.target.value)}
            value={description}
            placeholder="What happened with this order?"
          />
        </FormField>
      </div>
    </AdminFormModal>
  );
};

export default OrderCancelConfirmationModal;

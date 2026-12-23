import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  adminAddOrderDeliveryChargeApi,
  adminAddOrderDeliveryCostApi,
} from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, { FormActions, FormField } from "./AdminFormModal";
import { getFieldClass } from "./formFieldStyles";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
  type: string;
}

const AdminAddOrderDeliveryChargeOrCostModal = ({
  handleClose,
  orderDetails,
  type,
}: Props) => {
  const queryClient = useQueryClient();
  const [deliveryCost, setDeliveryCost] = useState<number>(0);

  const { api: updateOrderDeliveryCostApi } = adminAddOrderDeliveryCostApi();
  const {
    mutateAsync: updateOrderDeliveryCostMutateAsync,
    isLoading: isSavingCost,
  } = useMutation(
    updateOrderDeliveryCostApi,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        handleClose();
      },
    }
  );

  const { api: updateOrderDeliveryChargeApi } =
    adminAddOrderDeliveryChargeApi();
  const {
    mutateAsync: updateOrderDeliveryChargeMutateAsync,
    isLoading: isSavingCharge,
  } = useMutation(
    updateOrderDeliveryChargeApi,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        handleClose();
      },
    }
  );

  const handleUpdateOrderTrackingId = () => {
    if (type === "cost") {
      const data = {
        orderId: orderDetails?.orderId,
        deliveryCost: deliveryCost,
        userId: orderDetails?.userId?._id,
      };
      toast.promise(
        updateOrderDeliveryCostMutateAsync(data),
        {
          success: "Delivery cost updated Successful",
          error: "Error updating delivery cost",
          loading: "Updating order delivery cost",
        },
        {
          id: "update-delivery-cost",
        }
      );
    } else {
      const data = {
        orderId: orderDetails?.orderId,
        deliveryCharge: deliveryCost,
        userId: orderDetails?.userId?._id,
      };
      toast.promise(
        updateOrderDeliveryChargeMutateAsync(data),
        {
          success: "Delivery charge updated Successful",
          error: "Error updating delivery charge",
          loading: "Updating order delivery charge",
        },
        {
          id: "update-delivery-charge",
        }
      );
    }
  };

  useEffect(() => {
    if (orderDetails) {
      if (type === "cost") {
        setDeliveryCost(orderDetails?.deliveryCost);
      } else {
        setDeliveryCost(orderDetails?.deliveryCharge);
      }
    }
  }, [orderDetails]);
  return (
    <AdminFormModal
      title={`Update delivery ${type}`}
      subtitle={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      maxWidth="max-w-sm"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleUpdateOrderTrackingId}
          isSaving={isSavingCost || isSavingCharge}
          saveLabel="Update"
        />
      }
    >
      <FormField label={`Delivery ${type} (৳)`} required>
        <input
          autoFocus
          type="number"
          className={getFieldClass(false, "px-3")}
          onChange={(e) => setDeliveryCost(Number(e.target.value))}
          value={deliveryCost}
          required
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleUpdateOrderTrackingId();
            }
          }}
        />
      </FormField>
    </AdminFormModal>
  );
};

export default AdminAddOrderDeliveryChargeOrCostModal;

import { Button, CurrencyField, Dialog } from "@/Components/ui";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  adminAddOrderDeliveryChargeApi,
  adminAddOrderDeliveryCostApi,
} from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
  /** `charge` is what the customer pays; `cost` is what the courier bills us. */
  type: "charge" | "cost";
}

const AdminAddOrderDeliveryChargeOrCostModal = ({
  handleClose,
  orderDetails,
  type,
}: Props) => {
  const queryClient = useQueryClient();
  const isCost = type === "cost";
  const [amount, setAmount] = useState<number | undefined>(
    isCost ? orderDetails?.deliveryCost : orderDetails?.deliveryCharge,
  );

  const onSuccess = () => {
    queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
    handleClose();
  };
  const { api: updateOrderDeliveryCostApi } = adminAddOrderDeliveryCostApi();
  const { mutateAsync: updateCost, isLoading: isSavingCost } = useMutation(
    updateOrderDeliveryCostApi,
    { onSuccess },
  );
  const { api: updateOrderDeliveryChargeApi } =
    adminAddOrderDeliveryChargeApi();
  const { mutateAsync: updateCharge, isLoading: isSavingCharge } = useMutation(
    updateOrderDeliveryChargeApi,
    { onSuccess },
  );
  const isSaving = isSavingCost || isSavingCharge;

  const handleSave = () => {
    const order = {
      orderId: orderDetails?.orderId,
      userId: orderDetails?.userId?._id,
    };
    toast.promise(
      isCost
        ? updateCost({ ...order, deliveryCost: amount })
        : updateCharge({ ...order, deliveryCharge: amount }),
      {
        success: `Delivery ${type} updated`,
        error: `The delivery ${type} could not be updated`,
        loading: `Updating delivery ${type}`,
      },
      { id: `update-delivery-${type}` },
    );
  };

  return (
    <Dialog
      open
      dismissible={false}
      onClose={handleClose}
      size="sm"
      title={`Edit delivery ${type}`}
      description={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      footer={
        <>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="primary" loading={isSaving} onClick={handleSave}>
            Save {type}
          </Button>
        </>
      }
    >
      <CurrencyField
        label={`Delivery ${type}`}
        required
        autoFocus
        helper={
          isCost
            ? "What the courier bills the shop."
            : "What the customer pays for delivery."
        }
        value={amount ?? ""}
        onChange={(event) => setAmount(Number(event.target.value))}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !isSaving) handleSave();
        }}
      />
    </Dialog>
  );
};

export default AdminAddOrderDeliveryChargeOrCostModal;

import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  adminAddOrderDeliveryChargeApi,
  adminAddOrderDeliveryCostApi,
} from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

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
  const { mutateAsync: updateOrderDeliveryCostMutateAsync } = useMutation(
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
  const { mutateAsync: updateOrderDeliveryChargeMutateAsync } = useMutation(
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
    <div className="flex w-full items-center justify-center">
      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-lg bg-white p-4">
        <p className="text-center text-xl font-bold">Delivery {type}</p>
        <input
          type="number"
          className=" w-full rounded-lg bg-slate-200 p-2"
          onChange={(e) => setDeliveryCost(Number(e.target.value))}
          value={deliveryCost}
          required
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleUpdateOrderTrackingId();
            }
          }}
        />
        <div className="flex gap-4">
          <button
            className="w-[150px] rounded-lg bg-red-600 p-2 text-white"
            onClick={() => {
              handleClose();
            }}
          >
            Close
          </button>
          <button
            className="bg-primary w-[150px] rounded-lg p-2 text-white"
            onClick={() => handleUpdateOrderTrackingId()}
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminAddOrderDeliveryChargeOrCostModal;

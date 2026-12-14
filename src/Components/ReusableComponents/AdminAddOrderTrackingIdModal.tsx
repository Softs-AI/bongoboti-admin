import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminAddOrderTrackingApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const AdminAddOrderTrackingIdModal = ({ handleClose, orderDetails }: Props) => {
  const queryClient = useQueryClient();
  const [trackingId, setTrackingId] = useState<string>("");
  const { api: updateOrderTrackingApi } = adminAddOrderTrackingApi();

  const { mutateAsync: updateOrderTrackingMutateAsync } = useMutation(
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

  return (
    <div className="flex items-center justify-center w-full">
      <div className="flex flex-col gap-4 items-center justify-center w-full bg-white rounded-lg p-4">
        <p className="text-center text-xl font-bold">Add Tracking ID</p>
        <input
          type="text"
          className=" w-full p-2 bg-slate-300 rounded-lg"
          onChange={(e) => setTrackingId(e.target.value)}
          value={trackingId}
        />
        <div className="flex gap-4">
          <button
            className="w-[150px] bg-red-500 p-2 rounded-lg text-white"
            onClick={() => {
              handleClose();
              setTrackingId("");
            }}
          >
            Close
          </button>
          <button
            className="w-[150px] bg-blue-500 p-2 rounded-lg text-white"
            onClick={() => handleUpdateOrderTrackingId()}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminAddOrderTrackingIdModal;

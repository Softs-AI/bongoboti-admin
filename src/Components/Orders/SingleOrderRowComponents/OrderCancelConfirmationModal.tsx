import { adminUpdateOrderStatusApi } from "@/services/adminOrdersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useMutation } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";
import { DataContext } from "@/Context/DataProvider";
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
    <div className="w-[500px] bg-white p-4 rounded-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-xl">Order Cancel Modal</h2>
        <button
          className="p-2 border rounded cursor-pointer"
          onClick={handleClose}
        >
          <BiX />
        </button>
      </div>
      <AdminCustomDropdown
        label="Cancel Reason"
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
      <div className="mb-4">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          Cancel Description
        </label>
        <textarea
          className="focus:shadow-outline border-slate-300 h-[115px] w-full appearance-none rounded border px-3 py-2 text-sm font-normal leading-tight focus:outline-none"
          name="details"
          onChange={(e) => setDescription(e.target.value)}
          value={description}
          aria-multiline
          placeholder="Cancel Description"
        />
      </div>
      <div className="flex items-center justify-center">
        <button
          onClick={handleUpdateOrderStatus}
          disabled={!cancelReason?.length || !description?.length || isLoading}
          className="bg-red-400 px-4 py-2 rounded text-white disabled:bg-slate-400 cursor-pointer hover:bg-red-600"
        >
          Cancel Order
        </button>
      </div>
    </div>
  );
};

export default OrderCancelConfirmationModal;

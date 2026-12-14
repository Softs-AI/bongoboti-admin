import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminUpdateDeliveryAddressApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BiX } from "react-icons/bi";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const AdminUpdateUserInformationModal = ({
  handleClose,
  orderDetails,
}: Props) => {
  const queryClient = useQueryClient();
  const [deliveryAddress, setDeliveryAddress] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");

  const { api: updateOrderAddressApi } = adminUpdateDeliveryAddressApi();

  const { mutateAsync: updateOrderAddressMutateAsync } = useMutation(
    updateOrderAddressApi,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
        queryClient.invalidateQueries(["getAdminOrdersListApi"]);
        queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
        handleClose();
      },
    },
  );

  const handleUpdateOrderDeliveryAddress = () => {
    const data = {
      orderId: orderDetails?.orderId,
      deliveryAddress: deliveryAddress,
      name: userName,
      phoneNumber: phoneNumber,
      userId: orderDetails?.userId,
      note,
    };
    toast.promise(
      updateOrderAddressMutateAsync(data),
      {
        success: "Delivery address updated Successful",
        error: "Error updating address",
        loading: "Updating order delivery address",
      },
      {
        id: "update-order-delivery-address",
      },
    );
  };

  useEffect(() => {
    if (orderDetails) {
      setUserName(orderDetails?.name);
      setPhoneNumber(orderDetails?.phoneNumber);
      setDeliveryAddress(orderDetails?.deliveryAddress);
      setNote(orderDetails?.notes[0]?.message);
    }
  }, [orderDetails]);

  return (
    <div className="flex w-[400px] items-center justify-center md:w-[600px]">
      <div className="flex w-full flex-col gap-2 rounded-lg bg-slate-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Name & Address Update</h2>
          <button onClick={handleClose}>
            <BiX className="text-2xl" />
          </button>
        </div>
        <label htmlFor="name" className="block text-sm font-normal">
          Name:
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          className="w-full rounded border p-2 text-sm font-normal"
        />
        <label htmlFor="name" className="block text-sm font-normal">
          Phone Number:
        </label>
        <input
          type="phone"
          id="phone"
          name="phone"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full rounded border p-2 text-sm font-normal"
          onKeyDown={(e) => {
            if (
              !/[\d\b]/.test(e.key) &&
              !["ArrowLeft", "ArrowRight", "Backspace"].includes(e.key)
            ) {
              e.preventDefault();
            }
          }}
        />
        <label htmlFor="name" className="block text-sm font-normal">
          Delivery Address:
        </label>
        <textarea
          id="deliveryAddress"
          name="deliveryAddress"
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
          className="h-20 w-full rounded border p-2 text-sm font-normal"
        />
        <label htmlFor="name" className="block text-sm font-normal">
          Note:
        </label>
        <textarea
          id="note"
          name="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="h-20 w-full rounded border p-2 text-sm font-normal"
        />
        <button
          className="bg-primary rounded-lg p-2 text-sm text-white disabled:bg-gray-400"
          onClick={() => handleUpdateOrderDeliveryAddress()}
          disabled={
            orderDetails?.name === userName &&
            orderDetails?.phoneNumber === phoneNumber &&
            orderDetails?.deliveryAddress === deliveryAddress &&
            orderDetails?.notes[0]?.message === note
          }
        >
          Update
        </button>
      </div>
    </div>
  );
};

export default AdminUpdateUserInformationModal;

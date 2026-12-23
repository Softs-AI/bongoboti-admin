import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminUpdateDeliveryAddressApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminFormModal, { FormActions, FormField } from "./AdminFormModal";
import { getFieldClass } from "./formFieldStyles";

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

  const { mutateAsync: updateOrderAddressMutateAsync, isLoading } = useMutation(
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
    <AdminFormModal
      title="Edit customer details"
      subtitle={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      maxWidth="max-w-xl"
      onClose={handleClose}
      footer={
        <FormActions
          onCancel={handleClose}
          onSave={handleUpdateOrderDeliveryAddress}
          isSaving={isLoading}
          disabled={
            orderDetails?.name === userName &&
            orderDetails?.phoneNumber === phoneNumber &&
            orderDetails?.deliveryAddress === deliveryAddress &&
            orderDetails?.notes[0]?.message === note
          }
          saveLabel="Update"
        />
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name">
          <input
            type="text"
            id="name"
            name="name"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className={getFieldClass(false, "px-3")}
          />
        </FormField>
        <FormField label="Phone number">
          <input
            type="phone"
            id="phone"
            name="phone"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className={getFieldClass(false, "px-3")}
            onKeyDown={(e) => {
              if (
                !/[\d\b]/.test(e.key) &&
                !["ArrowLeft", "ArrowRight", "Backspace", "Tab"].includes(e.key)
              ) {
                e.preventDefault();
              }
            }}
          />
        </FormField>
        <FormField label="Delivery address" className="sm:col-span-2">
          <textarea
            id="deliveryAddress"
            name="deliveryAddress"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            className={getFieldClass(false, "h-20 resize-y px-3 py-2")}
          />
        </FormField>
        <FormField label="Note" className="sm:col-span-2">
          <textarea
            id="note"
            name="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className={getFieldClass(false, "h-20 resize-y px-3 py-2")}
          />
        </FormField>
      </div>
    </AdminFormModal>
  );
};

export default AdminUpdateUserInformationModal;

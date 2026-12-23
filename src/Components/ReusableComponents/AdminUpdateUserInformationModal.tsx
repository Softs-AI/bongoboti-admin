import { Button, Dialog, TextAreaField, TextField } from "@/Components/ui";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminUpdateDeliveryAddressApi } from "@/services/adminOrdersServices";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";

interface Props {
  handleClose: () => void;
  orderDetails?: AdminSingleOrderDetails;
}

const NAVIGATION_KEYS = ["ArrowLeft", "ArrowRight", "Backspace", "Tab"];

const AdminUpdateUserInformationModal = ({
  handleClose,
  orderDetails,
}: Props) => {
  const queryClient = useQueryClient();
  const savedNote = orderDetails?.notes?.[0]?.message;
  const [name, setName] = useState(orderDetails?.name);
  const [phoneNumber, setPhoneNumber] = useState(orderDetails?.phoneNumber);
  const [deliveryAddress, setDeliveryAddress] = useState(
    orderDetails?.deliveryAddress,
  );
  const [note, setNote] = useState(savedNote);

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

  const handleSave = () => {
    toast.promise(
      updateOrderAddressMutateAsync({
        orderId: orderDetails?.orderId,
        deliveryAddress,
        name,
        phoneNumber,
        userId: orderDetails?.userId,
        note,
      }),
      {
        success: "Customer details updated",
        error: "The customer details could not be updated",
        loading: "Updating customer details",
      },
      { id: "update-order-delivery-address" },
    );
  };

  const isUnchanged =
    orderDetails?.name === name &&
    orderDetails?.phoneNumber === phoneNumber &&
    orderDetails?.deliveryAddress === deliveryAddress &&
    savedNote === note;

  return (
    <Dialog
      open
      dismissible={false}
      onClose={handleClose}
      title="Edit customer details"
      description={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
      footer={
        <>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            variant="primary"
            loading={isLoading}
            disabled={isUnchanged}
            onClick={handleSave}
          >
            Save details
          </Button>
        </>
      }
    >
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <TextField
          label="Name"
          name="name"
          value={name ?? ""}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label="Phone number"
          name="phone"
          type="tel"
          inputMode="numeric"
          value={phoneNumber ?? ""}
          onChange={(event) => setPhoneNumber(event.target.value)}
          onKeyDown={(event) => {
            if (!/\d/.test(event.key) && !NAVIGATION_KEYS.includes(event.key))
              event.preventDefault();
          }}
        />
        <TextAreaField
          label="Delivery address"
          name="deliveryAddress"
          rows={3}
          className="sm:col-span-2"
          value={deliveryAddress ?? ""}
          onChange={(event) => setDeliveryAddress(event.target.value)}
        />
        <TextAreaField
          label="Note"
          name="note"
          rows={3}
          className="sm:col-span-2"
          value={note ?? ""}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </Dialog>
  );
};

export default AdminUpdateUserInformationModal;

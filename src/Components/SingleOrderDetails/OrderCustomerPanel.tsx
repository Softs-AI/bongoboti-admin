import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminUpdateDeliveryAddressApi } from "@/services/adminOrdersServices";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiPhone } from "react-icons/fi";
import {
  Button,
  buttonClass,
  DescriptionList,
  Panel,
  TextAreaField,
  TextField,
} from "../ui";

const NAVIGATION_KEYS = ["ArrowLeft", "ArrowRight", "Backspace", "Tab"];

/** Who the parcel goes to; name, phone and address are edited in place. */
const OrderCustomerPanel = ({
  order,
  onSaved,
}: {
  order: AdminSingleOrderDetails;
  onSaved: () => void;
}) => {
  const [name, setName] = useState(order.name);
  const [phoneNumber, setPhoneNumber] = useState(order.phoneNumber);
  const [deliveryAddress, setDeliveryAddress] = useState(order.deliveryAddress);

  const reset = () => {
    setName(order.name);
    setPhoneNumber(order.phoneNumber);
    setDeliveryAddress(order.deliveryAddress);
  };
  useEffect(reset, [order]);

  const { api } = adminUpdateDeliveryAddressApi();
  const { mutateAsync, isLoading } = useMutation(api, { onSuccess: onSaved });

  const handleSave = () =>
    toast.promise(
      mutateAsync({
        orderId: order.orderId,
        deliveryAddress,
        name,
        phoneNumber,
        userId: order.userId,
      }),
      {
        success: "Customer details updated",
        error: "The customer details could not be updated",
        loading: "Updating customer details",
      },
      { id: "update-order-delivery-address" },
    );

  const isDirty =
    order.name !== name ||
    order.phoneNumber !== phoneNumber ||
    order.deliveryAddress !== deliveryAddress;

  return (
    <Panel
      title="Customer and address"
      actions={
        order.phoneNumber ? (
          <a
            href={`tel:${order.phoneNumber}`}
            className={buttonClass("secondary", "sm")}
          >
            <FiPhone aria-hidden /> Call
          </a>
        ) : undefined
      }
    >
      <div className="grid gap-4">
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
          inputClassName="tabular-nums"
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
          value={deliveryAddress ?? ""}
          onChange={(event) => setDeliveryAddress(event.target.value)}
        />
        {isDirty ? (
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={reset} disabled={isLoading}>
              Discard
            </Button>
            <Button onClick={handleSave} loading={isLoading}>
              Save changes
            </Button>
          </div>
        ) : null}
      </div>
      <DescriptionList
        layout="inline"
        className="mt-5 border-t border-line pt-4"
        items={[
          { label: "Email", value: order.email },
          { label: "Division", value: order.division },
          { label: "District", value: order.district },
          { label: "Delivery", value: order.delivery },
        ]}
      />
    </Panel>
  );
};

export default OrderCustomerPanel;

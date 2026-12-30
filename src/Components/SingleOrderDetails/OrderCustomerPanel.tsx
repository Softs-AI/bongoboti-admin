import { getCustomerBadge } from "@/Components/Orders/SingleOrderRowComponents/orderRowHelpers";
import { copyToClipboard } from "@/Components/utils/PriceCalculator";
import { ROUTES } from "@/Routes";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { adminUpdateDeliveryAddressApi } from "@/services/adminOrdersServices";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiCopy, FiEdit2, FiPhone } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  Avatar,
  Badge,
  Button,
  buttonClass,
  DescriptionList,
  formatNumber,
  IconButton,
  Panel,
  TextAreaField,
  TextField,
} from "../ui";

const NAVIGATION_KEYS = ["ArrowLeft", "ArrowRight", "Backspace", "Tab"];

/** Who the parcel goes to, and how they have ordered before. */
const OrderCustomerPanel = ({
  order,
  onSaved,
}: {
  order: AdminSingleOrderDetails;
  onSaved: () => void;
}) => {
  const [isEditing, setIsEditing] = useState(false);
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
  const { mutateAsync, isLoading } = useMutation(api, {
    onSuccess: () => {
      setIsEditing(false);
      onSaved();
    },
  });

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

  if (!isEditing)
    return (
      <Panel
        title="Customer"
        actions={
          <>
            <Button
              size="sm"
              icon={<FiEdit2 aria-hidden />}
              onClick={() => setIsEditing(true)}
            >
              Edit
            </Button>
            {order.phoneNumber ? (
              <a
                href={`tel:${order.phoneNumber}`}
                className={buttonClass("secondary", "sm")}
              >
                <FiPhone aria-hidden /> Call
              </a>
            ) : null}
          </>
        }
      >
        <CustomerSummary order={order} />
      </Panel>
    );

  return (
    <Panel title="Edit customer">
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
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            onClick={() => {
              reset();
              setIsEditing(false);
            }}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            loading={isLoading}
            disabled={!isDirty}
          >
            Save changes
          </Button>
        </div>
      </div>
    </Panel>
  );
};

const CustomerSummary = ({ order }: { order: AdminSingleOrderDetails }) => {
  const customer = order.userId;
  const badge = getCustomerBadge(customer);
  // The account can belong to someone else than the parcel.
  const accountName =
    customer?.name && customer.name !== order.name ? customer.name : "";
  const accountPhone =
    customer?.mobileNumber && customer.mobileNumber !== order.phoneNumber
      ? customer.mobileNumber
      : "";
  const details = [
    { label: "Delivery", value: order.delivery },
    { label: "District", value: order.district },
    { label: "Division", value: order.division || customer?.division },
    { label: "Email", value: order.email || customer?.email },
    {
      label: "Account",
      value: [accountName, accountPhone].filter(Boolean).join(", "),
    },
    {
      label: "Account address",
      value:
        customer?.deliveryAddress !== order.deliveryAddress
          ? customer?.deliveryAddress
          : "",
    },
  ].filter((item) => item.value);

  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={order.name} picture={customer?.profilePicture} size="lg" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="min-w-0 font-semibold break-words text-gray-900">
              {order.name || "No name"}
            </p>
            {customer?.isSuspended ? (
              <Badge tone="danger">Blocked</Badge>
            ) : customer ? (
              <Badge tone={badge.tone}>{badge.label}</Badge>
            ) : null}
          </div>
          {order.phoneNumber ? (
            <p className="flex items-center gap-1 text-sm text-gray-700 tabular-nums">
              {order.phoneNumber}
              <IconButton
                size="sm"
                label="Copy phone number"
                className="-my-1.5"
                onClick={() => copyToClipboard(order.phoneNumber, "Phone Number")}
              >
                <FiCopy aria-hidden className="size-3.5" />
              </IconButton>
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 rounded-md bg-gray-50 px-3 py-2.5">
        <h3 className="text-xs font-medium text-gray-500">Delivery address</h3>
        <div className="mt-0.5 flex items-start justify-between gap-2">
          <p className="min-w-0 text-sm break-words whitespace-pre-line text-gray-900">
            {order.deliveryAddress || "No address"}
          </p>
          {order.deliveryAddress ? (
            <IconButton
              size="sm"
              label="Copy address"
              className="-my-1.5 -mr-1.5"
              onClick={() => copyToClipboard(order.deliveryAddress, "Address")}
            >
              <FiCopy aria-hidden className="size-3.5" />
            </IconButton>
          ) : null}
        </div>
      </div>

      {details.length ? (
        <DescriptionList layout="inline" className="mt-3" items={details} />
      ) : null}

      <div className="mt-4 border-t border-line pt-4">
        {customer ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-gray-900">
                Order history
              </h3>
              {customer._id ? (
                <Link
                  to={ROUTES.USERS.VIEW(customer._id)}
                  className="rounded-sm text-xs font-medium text-brand-600 hover:underline"
                >
                  Open profile
                </Link>
              ) : null}
            </div>
            <dl className="m-0 mt-3 grid grid-cols-4 gap-2 text-center">
              {[
                { label: "Orders", value: customer.totalOrderCount },
                { label: "Pending", value: customer.totalPendingOrderCount },
                { label: "Completed", value: customer.totalCompletedOrderCount },
                { label: "Cancelled", value: customer.totalCanceledOrderCount },
              ].map((item) => (
                <div key={item.label} className="flex min-w-0 flex-col-reverse">
                  <dt className="text-xs text-gray-500">{item.label}</dt>
                  <dd className="m-0 text-lg font-semibold text-gray-900 tabular-nums">
                    {formatNumber(item.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className="text-sm text-gray-500">
            Guest checkout. This order has no account.
          </p>
        )}
      </div>
    </>
  );
};

export default OrderCustomerPanel;

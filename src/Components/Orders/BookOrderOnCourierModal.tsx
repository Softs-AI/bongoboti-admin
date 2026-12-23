import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  CourierType,
  getAdminCouriersApi,
  SingleCourier,
} from "@/services/courierServices";
import { useQuery } from "@tanstack/react-query";
import { ComponentType, useMemo, useState } from "react";
import {
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  SelectField,
  TableSkeleton,
} from "../ui";
import BookOrderOnCarrybeeModal from "./BookOrderOnCarrybeeModal";
import BookOrderOnPathaoModal from "./BookOrderOnPathaoModal";
import BookOrderOnRedxModal from "./BookOrderOnRedxModal";
import BookOrderOnSteadfastModal from "./BookOrderOnSteadfastModal";
import { CourierFormProps } from "./courierBookingHelpers";

/** In the order they are offered. */
const COURIER_FORMS: [CourierType, ComponentType<CourierFormProps>][] = [
  ["PATHAO", BookOrderOnPathaoModal],
  ["STEADFAST", BookOrderOnSteadfastModal],
  ["REDX", BookOrderOnRedxModal],
  ["CARRYBEE", BookOrderOnCarrybeeModal],
];
const rank = (type: CourierType) =>
  COURIER_FORMS.findIndex(([courierType]) => courierType === type);

const BookOrderOnCourierModal = ({
  orderDetails,
  handleClose,
}: {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
}) => {
  const [selectedId, setSelectedId] = useState("");

  const { api: getCouriersApi, getKey: getCouriersKey } = getAdminCouriersApi();
  const {
    data: couriersData,
    isLoading,
    isError,
    refetch,
  } = useQuery(getCouriersKey(), getCouriersApi, {
    refetchOnWindowFocus: false,
  });

  const couriers = useMemo(
    () =>
      (couriersData?.results ?? [])
        .filter((courier) => rank(courier.courierType) >= 0)
        .sort(
          (a, b) =>
            rank(a.courierType) - rank(b.courierType) ||
            a.nickname.localeCompare(b.nickname),
        ),
    [couriersData],
  );
  const selectedCourier: SingleCourier | undefined =
    couriers.find((courier) => courier._id === selectedId) ?? couriers[0];
  const CourierForm = COURIER_FORMS.find(
    ([courierType]) => courierType === selectedCourier?.courierType,
  )?.[1];

  return (
    <Dialog
      open
      flush
      dismissible={false}
      onClose={handleClose}
      size="xl"
      title="Book courier"
      description={
        orderDetails?.orderId ? `Order ${orderDetails.orderId}` : undefined
      }
    >
      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState
          message="Couriers could not be loaded."
          onRetry={() => refetch()}
        />
      ) : selectedCourier && CourierForm ? (
        <>
          <div className="border-b border-line px-5 py-4">
            <SelectField
              label="Courier account"
              className="sm:max-w-80"
              value={selectedCourier._id}
              onChange={(event) => setSelectedId(event.target.value)}
              options={couriers.map((courier) => ({
                value: courier._id,
                label: `${courier.nickname} (${courier.courierType})`,
              }))}
            />
          </div>
          <CourierForm
            orderDetails={orderDetails}
            handleClose={handleClose}
            selectedCourier={selectedCourier}
          />
        </>
      ) : (
        <EmptyState
          title="No supported courier found"
          message="Add a Pathao, Steadfast, RedX or Carrybee courier in courier settings first."
          action={<Button onClick={handleClose}>Close</Button>}
        />
      )}
    </Dialog>
  );
};

export default BookOrderOnCourierModal;

import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { getAdminCouriersApi, SingleCourier } from "@/services/courierServices";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { FiX } from "react-icons/fi";
import { Button, EmptyState, IconButton, TableSkeleton } from "../ui";
import BookOrderOnPathaoModal from "./BookOrderOnPathaoModal";
import BookOrderOnSteadfastModal from "./BookOrderOnSteadfastModal";
import BookOrderOnRedxModal from "./BookOrderOnRedxModal";
import BookOrderOnCarrybeeModal from "./BookOrderOnCarrybeeModal";
import { bookingControlClass, bookingLabelClass } from "./courierBookingStyles";

const SUPPORTED_COURIER_TYPES = [
  "PATHAO",
  "STEADFAST",
  "REDX",
  "CARRYBEE",
] as const;

const COURIER_FORM_MAP: Record<
  string,
  React.ComponentType<{
    orderDetails?: AdminSingleOrderDetails;
    handleClose: () => void;
    selectedCourier: SingleCourier;
  }>
> = {
  PATHAO: BookOrderOnPathaoModal,
  STEADFAST: BookOrderOnSteadfastModal,
  REDX: BookOrderOnRedxModal,
  CARRYBEE: BookOrderOnCarrybeeModal,
};

const BookOrderOnCourierModal = ({
  orderDetails,
  handleClose,
}: {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
}) => {
  const [selectedCourierIndex, setSelectedCourierIndex] = useState(0);

  const { api: getCouriersApi, getKey: getCouriersKey } =
    getAdminCouriersApi();
  const { data: couriersData, isLoading: isCouriersLoading } = useQuery(
    getCouriersKey(),
    getCouriersApi,
    { refetchOnWindowFocus: false },
  );

  const couriers = useMemo(() => {
    return (couriersData?.results ?? [])
      .filter((courier: SingleCourier) =>
        SUPPORTED_COURIER_TYPES.includes(courier.courierType as any),
      )
      .sort((a: SingleCourier, b: SingleCourier) => {
        const priority = (type: string) =>
          type === "PATHAO"
            ? 0
            : type === "STEADFAST"
              ? 1
              : type === "REDX"
                ? 2
                : type === "CARRYBEE"
                  ? 3
                  : 4;
        return (
          priority(a.courierType) - priority(b.courierType) ||
          a.nickname.localeCompare(b.nickname)
        );
      });
  }, [couriersData]);

  const selectedCourier: SingleCourier = couriers[selectedCourierIndex] ?? couriers[0];

  useEffect(() => {
    if (selectedCourierIndex >= couriers.length) {
      setSelectedCourierIndex(0);
    }
  }, [couriers.length, selectedCourierIndex]);

  if (isCouriersLoading) {
    return (
      <div className="w-[min(94vw,720px)] rounded-2xl bg-surface shadow-dialog">
        <TableSkeleton rows={6} />
      </div>
    );
  }

  if (!selectedCourier) {
    return (
      <div className="w-[min(94vw,480px)] rounded-2xl bg-surface shadow-dialog">
        <EmptyState
          title="No supported courier found"
          message="Add a Pathao, Steadfast, RedX or Carrybee courier in courier settings first."
          action={<Button onClick={handleClose}>Close</Button>}
        />
      </div>
    );
  }

  const CourierForm = COURIER_FORM_MAP[selectedCourier.courierType];

  return (
    <div
      className="flex w-[min(94vw,720px)] flex-col overflow-hidden rounded-2xl bg-surface shadow-dialog"
      style={{ maxHeight: "90vh" }}
    >
      <header className="shrink-0 border-b border-line px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900">
              Book courier
            </h2>
            {orderDetails?.orderId ? (
              <p className="text-xs text-gray-500">
                Order {orderDetails.orderId}
              </p>
            ) : null}
          </div>
          <IconButton label="Close" onClick={handleClose}>
            <FiX className="size-4" />
          </IconButton>
        </div>
        <label className={`${bookingLabelClass} mt-3`}>
          <span>Courier account</span>
          <select
            value={selectedCourierIndex}
            onChange={(e) => setSelectedCourierIndex(Number(e.target.value))}
            className={bookingControlClass(false)}
          >
            {couriers.map((courier: SingleCourier, index: number) => (
              <option key={courier._id} value={index}>
                {courier.nickname} ({courier.courierType})
              </option>
            ))}
          </select>
        </label>
      </header>

      {/* Form — fills remaining height, scroll lives inside */}
      <div className="flex min-h-0 flex-1 flex-col">
        {CourierForm ? (
          <CourierForm
            orderDetails={orderDetails}
            handleClose={handleClose}
            selectedCourier={selectedCourier}
          />
        ) : (
          <p className="p-6 text-center text-sm text-gray-500">
            Unsupported courier type: {selectedCourier.courierType}
          </p>
        )}
      </div>
    </div>
  );
};

export default BookOrderOnCourierModal;

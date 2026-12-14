import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { getAdminCouriersApi, SingleCourier } from "@/services/courierServices";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import BookOrderOnPathaoModal from "./BookOrderOnPathaoModal";
import BookOrderOnSteadfastModal from "./BookOrderOnSteadfastModal";
import BookOrderOnRedxModal from "./BookOrderOnRedxModal";
import BookOrderOnCarrybeeModal from "./BookOrderOnCarrybeeModal";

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
      <div className="flex w-[min(94vw,860px)] flex-col items-center justify-center gap-4 rounded-2xl bg-white p-10 shadow-2xl">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <p className="text-sm font-medium text-slate-600">
          Loading couriers...
        </p>
      </div>
    );
  }

  if (!selectedCourier) {
    return (
      <div className="w-[min(94vw,860px)] rounded-2xl bg-white p-8 shadow-2xl">
        <h2 className="text-center text-lg font-semibold text-slate-800">
          No supported couriers found
        </h2>
        <p className="mt-2 text-center text-sm text-slate-500">
          Add a Pathao, Steadfast, RedX or Carrybee courier in Courier Settings first.
        </p>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg bg-slate-700 px-6 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const CourierForm = COURIER_FORM_MAP[selectedCourier.courierType];

  return (
    <div
      className="flex w-[min(94vw,860px)] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      style={{ maxHeight: "90vh" }}
    >
      {/* Header — courier picker, never scrolls */}
      <div className="flex flex-shrink-0 flex-col gap-3 border-b border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400">
            Courier
          </p>
          <p className="mt-0.5 text-base font-semibold text-gray-900">
            {selectedCourier.nickname}
            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
              {selectedCourier.courierType}
            </span>
          </p>
        </div>
        <label className="flex flex-col gap-1 text-xs font-medium text-gray-600 sm:min-w-[220px]">
          <span>Switch courier</span>
          <select
            value={selectedCourierIndex}
            onChange={(e) => setSelectedCourierIndex(Number(e.target.value))}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            {couriers.map((courier: SingleCourier, index: number) => (
              <option key={courier._id} value={index}>
                {courier.nickname} ({courier.courierType})
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Form — fills remaining height, scroll lives inside */}
      <div className="flex min-h-0 flex-1 flex-col">
        {CourierForm ? (
          <CourierForm
            orderDetails={orderDetails}
            handleClose={handleClose}
            selectedCourier={selectedCourier}
          />
        ) : (
          <p className="p-6 text-center text-sm text-slate-500">
            Unsupported courier type: {selectedCourier.courierType}
          </p>
        )}
      </div>
    </div>
  );
};

export default BookOrderOnCourierModal;

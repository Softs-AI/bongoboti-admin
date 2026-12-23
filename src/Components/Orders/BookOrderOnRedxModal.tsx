import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getRedxAreasApi,
  getRedxChargeApi,
  getRedxPickupStoresApi,
} from "@/services/courierServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import {
  Checkbox,
  Combobox,
  Field,
  SelectField,
  TextAreaField,
  TextField,
} from "../ui";
import CourierBookingLayout, { BookingSection } from "./CourierBookingLayout";
import {
  bookingError,
  bookingField,
  CourierFormProps,
  getBookingErrorMessage,
} from "./courierBookingHelpers";
import { useBookedOrder } from "./useBookedOrder";

const validationSchema = Yup.object().shape({
  merchant_invoice_id: Yup.string().required("Invoice is required"),
  customer_name: Yup.string().required("Customer name is required"),
  customer_phone: Yup.string()
    .required("Customer phone is required")
    .matches(/^\d{11}$/, "Phone number must be 11 digits"),
  customer_address: Yup.string().required("Customer address is required"),
  delivery_area_id: Yup.number()
    .typeError("Select a delivery area")
    .min(1, "Select a delivery area")
    .required("Select a delivery area"),
  pickup_store_id: Yup.string(),
  cash_collection_amount: Yup.number()
    .typeError("COD amount must be a number")
    .min(0, "COD amount cannot be less than 0")
    .required("COD amount is required"),
  parcel_weight: Yup.number()
    .typeError("Weight must be a number")
    .min(1, "Weight must be at least 1 gram")
    .required("Weight is required"),
  value: Yup.number()
    .typeError("Declared value must be a number")
    .min(0, "Declared value cannot be less than 0")
    .required("Declared value is required"),
  instruction: Yup.string(),
  is_closed_box: Yup.boolean(),
});

const BookOrderOnRedxModal = ({
  orderDetails,
  handleClose,
  selectedCourier,
}: CourierFormProps) => {
  const finishBooking = useBookedOrder(handleClose);
  const [isBooking, setIsBooking] = useState(false);

  const courierId = selectedCourier._id;

  const areasApi = getRedxAreasApi(courierId);
  const { data: areasData, isLoading: isAreasLoading } = useQuery(
    areasApi.getKey(),
    areasApi.api,
    { refetchOnWindowFocus: false, staleTime: 60 * 60 * 1000 },
  );
  const areas = useMemo(() => areasData?.results ?? [], [areasData]);

  const storesApi = getRedxPickupStoresApi(courierId);
  const { data: storesData, isLoading: isStoresLoading } = useQuery(
    storesApi.getKey(),
    storesApi.api,
    { refetchOnWindowFocus: false },
  );
  const pickupStores = useMemo(
    () => storesData?.results ?? [],
    [storesData],
  );

  const parcelDetails = useMemo(
    () =>
      (orderDetails?.products ?? []).map((item) => ({
        name: item.name,
        category: item.brand || "General",
        value:
          Number(item.discountPrice || item.price || 0) *
          Number(item.quantity || 1),
      })),
    [orderDetails],
  );

  const formik = useFormik({
    initialValues: {
      merchant_invoice_id: "",
      customer_name: "",
      customer_phone: "",
      customer_address: "",
      delivery_area_id: 0,
      pickup_store_id: "",
      cash_collection_amount: 0,
      parcel_weight: 500,
      value: 0,
      instruction: "",
      is_closed_box: false,
    },
    validationSchema,
    onSubmit: async (values) => {
      const area = areas.find(
        (item) => item.id === Number(values.delivery_area_id),
      );
      if (!area) {
        toast.error("Select a delivery area");
        return;
      }

      setIsBooking(true);
      try {
        const response = await axios.post(
          `${BASE_URL_ADMIN}/couriers/parcel/add-new-on-redx`,
          {
            courierId,
            merchant_invoice_id: values.merchant_invoice_id,
            customer_name: values.customer_name,
            customer_phone: values.customer_phone,
            customer_address: values.customer_address,
            delivery_area: area.name,
            delivery_area_id: area.id,
            pickup_store_id: values.pickup_store_id || undefined,
            cash_collection_amount: Number(values.cash_collection_amount),
            parcel_weight: Number(values.parcel_weight),
            value: Number(values.value),
            instruction: values.instruction || undefined,
            is_closed_box: values.is_closed_box,
            parcel_details_json: parcelDetails,
          },
        );

        toast.success("Order booked on RedX");
        await finishBooking(response?.data?.result);
      } catch (error) {
        console.log(error);
        toast.error(getBookingErrorMessage(error));
      } finally {
        setIsBooking(false);
      }
    },
  });

  useEffect(() => {
    if (!orderDetails) return;

    formik.setFieldValue("merchant_invoice_id", orderDetails.orderId || "");
    formik.setFieldValue("customer_name", orderDetails.name || "");
    formik.setFieldValue("customer_phone", orderDetails.phoneNumber || "");
    formik.setFieldValue("customer_address", orderDetails.deliveryAddress || "");
    formik.setFieldValue("cash_collection_amount", orderDetails.dueAmount || 0);
    formik.setFieldValue("value", orderDetails.productPrice || 0);
    formik.setFieldValue("instruction", orderDetails.notes?.[0]?.message || "");
  }, [orderDetails]);

  // Preselect the courier's default store, or the only store there is.
  useEffect(() => {
    if (formik.values.pickup_store_id || !pickupStores.length) return;
    const defaultId = storesData?.defaultStoreId;
    const preferred =
      pickupStores.find((store) => String(store.id) === String(defaultId)) ??
      (pickupStores.length === 1 ? pickupStores[0] : undefined);
    if (preferred) formik.setFieldValue("pickup_store_id", String(preferred.id));
  }, [pickupStores, storesData?.defaultStoreId]);

  const areaOptions = useMemo(
    () =>
      areas.map((area) => ({
        value: String(area.id),
        label: `${area.name}${area.post_code ? ` (${area.post_code})` : ""}`,
        description: area.division_name,
      })),
    [areas],
  );

  const selectedStore = pickupStores.find(
    (store) => String(store.id) === String(formik.values.pickup_store_id),
  );
  const deliveryAreaId = Number(formik.values.delivery_area_id);
  const chargeParams = {
    courierId,
    delivery_area_id: deliveryAreaId,
    pickup_area_id: Number(selectedStore?.area_id ?? 0),
    cash_collection_amount: Number(formik.values.cash_collection_amount) || 0,
    weight: Number(formik.values.parcel_weight) || 500,
  };
  const chargeApi = getRedxChargeApi(chargeParams);
  const { data: chargeData, isFetching: isChargeLoading } = useQuery(
    chargeApi.getKey(),
    chargeApi.api,
    {
      refetchOnWindowFocus: false,
      retry: false,
      enabled: Boolean(deliveryAreaId && chargeParams.pickup_area_id),
    },
  );
  const charge = chargeData?.result;

  const chargeText =
    !deliveryAreaId || !selectedStore
      ? "Choose an area and a pickup store"
      : isChargeLoading
        ? "Calculating…"
        : charge
          ? `৳${charge.deliveryCharge} delivery + ৳${charge.codCharge} COD`
          : "Not available";

  return (
    <CourierBookingLayout
      orderDetails={orderDetails}
      onSubmit={formik.handleSubmit}
      onClose={handleClose}
      isBooking={isBooking}
      submitLabel="Book on RedX"
    >
      <BookingSection title="Recipient">
        <TextField
          label="Recipient name"
          required
          {...bookingField(formik, "customer_name")}
        />
        <TextField
          label="Phone"
          required
          inputMode="numeric"
          {...bookingField(formik, "customer_phone")}
        />
        <TextAreaField
          label="Delivery address"
          required
          rows={3}
          className="sm:col-span-full"
          {...bookingField(formik, "customer_address")}
        />
      </BookingSection>

      <BookingSection title="Location">
        <Combobox
          label="Delivery area"
          required
          placeholder="Area name or post code"
          loading={isAreasLoading}
          value={String(formik.values.delivery_area_id || "")}
          options={areaOptions}
          onChange={(value) =>
            formik.setFieldValue("delivery_area_id", Number(value) || 0)
          }
          onBlur={() => formik.setFieldTouched("delivery_area_id")}
          error={bookingError(formik, "delivery_area_id")}
          helper={
            orderDetails?.district
              ? `Customer district: ${orderDetails.district}`
              : undefined
          }
        />
        <SelectField
          label="Pickup store"
          options={[
            {
              value: "",
              label: isStoresLoading
                ? "Loading…"
                : pickupStores.length
                  ? "RedX default store"
                  : "No pickup store found",
            },
            ...pickupStores.map((store) => ({
              value: String(store.id),
              label: `${store.name}, ${store.area_name}`,
            })),
          ]}
          {...bookingField(formik, "pickup_store_id")}
        />
        <Field label="Estimated charge" group className="sm:col-span-full">
          <p role="status" className="text-sm text-gray-900 tabular-nums">
            {chargeText}
          </p>
        </Field>
      </BookingSection>

      <BookingSection title="Parcel">
        <TextField
          label="Amount to collect"
          required
          trailing="৳"
          inputMode="numeric"
          {...bookingField(formik, "cash_collection_amount")}
        />
        <TextField
          label="Declared value"
          required
          trailing="৳"
          inputMode="numeric"
          {...bookingField(formik, "value")}
        />
        <TextField
          label="Weight"
          required
          trailing="grams"
          inputMode="numeric"
          {...bookingField(formik, "parcel_weight")}
        />
        <TextField
          label="Invoice or order ID"
          required
          {...bookingField(formik, "merchant_invoice_id")}
        />
        <Checkbox
          className="sm:col-span-full"
          label="Closed box"
          description="The customer can't open the parcel before paying."
          checked={formik.values.is_closed_box}
          onChange={(event) =>
            formik.setFieldValue("is_closed_box", event.target.checked)
          }
        />
        <TextAreaField
          label="Instruction"
          rows={2}
          className="sm:col-span-full"
          placeholder="Optional"
          {...bookingField(formik, "instruction")}
        />
        {parcelDetails.length ? (
          <Field label="Items sent to RedX" group className="sm:col-span-full">
            <ul className="m-0 list-none space-y-1 text-xs text-gray-500">
              {parcelDetails.map((item, index) => (
                <li
                  key={`${item.name}-${index}`}
                  className="m-0 flex justify-between gap-4 tabular-nums"
                >
                  <span className="min-w-0 text-gray-700">{item.name}</span>
                  <span className="shrink-0">৳{item.value}</span>
                </li>
              ))}
            </ul>
          </Field>
        ) : null}
      </BookingSection>
    </CourierBookingLayout>
  );
};

export default BookOrderOnRedxModal;

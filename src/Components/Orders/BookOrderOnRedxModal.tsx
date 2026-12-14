import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getRedxAreasApi,
  getRedxChargeApi,
  getRedxPickupStoresApi,
  RedxArea,
  SingleCourier,
} from "@/services/courierServices";
import { Document, pdf } from "@react-pdf/renderer";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import { useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import SinglePage from "../ReusableComponents/PDF/SinglePage";

const MAX_AREA_OPTIONS = 100;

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

const getErrorMessage = (error: any) =>
  error?.response?.data?.message || "Error on booking";

const BookOrderOnRedxModal = ({
  orderDetails,
  handleClose,
  selectedCourier,
}: {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
  selectedCourier: SingleCourier;
}) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [isBooking, setIsBooking] = useState(false);
  const [areaSearch, setAreaSearch] = useState("");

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
        const blob = await pdf(
          <Document>
            <SinglePage
              orderDetails={response?.data?.result}
              userDetails={userDetails}
            />
          </Document>,
        ).toBlob();

        window.open(URL.createObjectURL(blob));
        queryClient.invalidateQueries();
        handleClose();
      } catch (error) {
        console.log(error);
        toast.error(getErrorMessage(error));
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

  const filteredAreas = useMemo(() => {
    const query = areaSearch.trim().toLowerCase();
    const selectedId = Number(formik.values.delivery_area_id);
    const matches = query
      ? areas.filter(
          (area) =>
            area.name.toLowerCase().includes(query) ||
            String(area.post_code ?? "").includes(query) ||
            (area.division_name ?? "").toLowerCase().includes(query),
        )
      : areas;
    const limited = matches.slice(0, MAX_AREA_OPTIONS);
    // Keep the chosen area visible even when the search no longer matches it.
    const selected = areas.find((area) => area.id === selectedId);
    if (selected && !limited.some((area) => area.id === selected.id)) {
      return [selected, ...limited];
    }
    return limited;
  }, [areas, areaSearch, formik.values.delivery_area_id]);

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

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
        <Section title="Customer Info">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Invoice / Order ID"
              value={formik.values.merchant_invoice_id}
              onChange={(v) => formik.setFieldValue("merchant_invoice_id", v)}
              error={
                formik.touched.merchant_invoice_id &&
                formik.errors.merchant_invoice_id
              }
            />
            <Field
              label="Customer Name"
              value={formik.values.customer_name}
              onChange={(v) => formik.setFieldValue("customer_name", v)}
              error={
                formik.touched.customer_name && formik.errors.customer_name
              }
            />
            <Field
              label="Phone"
              value={formik.values.customer_phone}
              onChange={(v) => formik.setFieldValue("customer_phone", v)}
              inputMode="numeric"
              error={
                formik.touched.customer_phone && formik.errors.customer_phone
              }
            />
            <Field
              label="COD Amount"
              value={String(formik.values.cash_collection_amount)}
              onChange={(v) =>
                formik.setFieldValue("cash_collection_amount", v)
              }
              inputMode="numeric"
              error={
                formik.touched.cash_collection_amount &&
                formik.errors.cash_collection_amount
              }
            />
            <div className="sm:col-span-2">
              <TextAreaField
                label="Delivery Address"
                value={formik.values.customer_address}
                onChange={(v) => formik.setFieldValue("customer_address", v)}
                error={
                  formik.touched.customer_address &&
                  formik.errors.customer_address
                }
              />
            </div>
          </div>
        </Section>

        <Section title="Delivery">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Search Area"
              value={areaSearch}
              onChange={setAreaSearch}
              placeholder={
                isAreasLoading
                  ? "Loading areas..."
                  : orderDetails?.district
                    ? `Customer district: ${orderDetails.district}`
                    : "Area name or post code"
              }
            />
            <SelectField
              label="Delivery Area"
              value={String(formik.values.delivery_area_id || "")}
              onChange={(v) =>
                formik.setFieldValue("delivery_area_id", Number(v) || 0)
              }
              options={[
                {
                  value: "",
                  label: isAreasLoading
                    ? "Loading..."
                    : filteredAreas.length
                      ? "Select area"
                      : "No matching area",
                },
                ...filteredAreas.map((area: RedxArea) => ({
                  value: String(area.id),
                  label: `${area.name}${area.post_code ? ` (${area.post_code})` : ""}`,
                })),
              ]}
              error={
                formik.touched.delivery_area_id &&
                formik.errors.delivery_area_id
              }
            />
            <SelectField
              label="Pickup Store"
              value={formik.values.pickup_store_id}
              onChange={(v) => formik.setFieldValue("pickup_store_id", v)}
              options={[
                {
                  value: "",
                  label: isStoresLoading
                    ? "Loading..."
                    : pickupStores.length
                      ? "RedX default store"
                      : "No pickup store found",
                },
                ...pickupStores.map((store) => ({
                  value: String(store.id),
                  label: `${store.name} — ${store.area_name}`,
                })),
              ]}
            />
            <div className="flex flex-col justify-end rounded-lg border border-dashed border-gray-200 bg-gray-50 px-3 py-2 text-sm">
              <span className="text-xs font-medium text-gray-500">
                Estimated charge
              </span>
              <span className="font-semibold text-gray-800">
                {!deliveryAreaId || !selectedStore
                  ? "Select area and pickup store"
                  : isChargeLoading
                    ? "Calculating..."
                    : charge
                      ? `৳${charge.deliveryCharge} delivery + ৳${charge.codCharge} COD`
                      : "Unavailable"}
              </span>
            </div>
          </div>
        </Section>

        <Section title="Parcel">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Weight (grams)"
              value={String(formik.values.parcel_weight)}
              onChange={(v) => formik.setFieldValue("parcel_weight", v)}
              inputMode="numeric"
              error={
                formik.touched.parcel_weight && formik.errors.parcel_weight
              }
            />
            <Field
              label="Declared Value"
              value={String(formik.values.value)}
              onChange={(v) => formik.setFieldValue("value", v)}
              inputMode="numeric"
              error={formik.touched.value && formik.errors.value}
            />
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={formik.values.is_closed_box}
                onChange={(e) =>
                  formik.setFieldValue("is_closed_box", e.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300"
              />
              Closed box (customer cannot open the parcel before paying)
            </label>
            <div className="sm:col-span-2">
              <TextAreaField
                label="Instruction"
                value={formik.values.instruction}
                onChange={(v) => formik.setFieldValue("instruction", v)}
                placeholder="Optional"
              />
            </div>
            {parcelDetails.length ? (
              <div className="sm:col-span-2 text-xs text-gray-500">
                <p className="mb-1 font-medium text-gray-600">
                  Items sent to RedX
                </p>
                <ul className="space-y-0.5">
                  {parcelDetails.map((item, index) => (
                    <li key={`${item.name}-${index}`}>
                      {index + 1}. {item.name} — ৳{item.value}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Section>
      </div>

      {/* Sticky footer — always visible */}
      <div className="flex flex-shrink-0 items-center gap-3 border-t border-gray-100 bg-white px-5 py-4">
        <button
          type="button"
          onClick={handleClose}
          disabled={isBooking}
          className="flex-1 rounded-xl border border-gray-200 bg-gray-50 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
        >
          Close
        </button>
        <button
          type="submit"
          disabled={isBooking}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {isBooking ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Booking...
            </>
          ) : (
            "Book on RedX"
          )}
        </button>
      </div>
    </form>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
    <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400">
      {title}
    </p>
    {children}
  </div>
);

const Field = ({
  label,
  value,
  onChange,
  error,
  inputMode,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | false;
  inputMode?: "text" | "numeric";
  placeholder?: string;
}) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
    <span>{label}</span>
    <input
      value={value}
      inputMode={inputMode}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
    />
    {error ? <span className="text-xs text-red-500">{error}</span> : null}
  </label>
);

const TextAreaField = ({
  label,
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | false;
  placeholder?: string;
}) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
    <span>{label}</span>
    <textarea
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      rows={3}
      className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
    />
    {error ? <span className="text-xs text-red-500">{error}</span> : null}
  </label>
);

const SelectField = ({
  label,
  value,
  onChange,
  options,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string | false;
}) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
    <span>{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    {error ? <span className="text-xs text-red-500">{error}</span> : null}
  </label>
);

export default BookOrderOnRedxModal;

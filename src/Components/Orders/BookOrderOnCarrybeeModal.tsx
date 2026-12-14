import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  CarrybeeSuggestion,
  getCarrybeeAreasApi,
  getCarrybeeCitiesApi,
  getCarrybeeStoresApi,
  getCarrybeeZonesApi,
  resolveCarrybeeAddressApi,
  searchCarrybeeAreasApi,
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

/**
 * Booking an order on Carrybee — the same shape as the RedX form, with
 * Carrybee's three-level location (city → zone → area). The location can be
 * picked from the lists, found with the type-ahead, or read off the customer's
 * address; the server also tries the address if none is picked.
 */

const validationSchema = Yup.object().shape({
  merchant_order_id: Yup.string()
    .required("Order id is required")
    .max(49, "At most 49 characters"),
  recipient_name: Yup.string()
    .trim()
    .min(2, "At least 2 characters")
    .max(99, "At most 99 characters")
    .required("Customer name is required"),
  recipient_phone: Yup.string()
    .required("Customer phone is required")
    .matches(/^01\d{9}$/, "Phone number must be 11 digits (01XXXXXXXXX)"),
  recipient_secondary_phone: Yup.string().matches(
    /^(01\d{9})?$/,
    "Must be 11 digits (01XXXXXXXXX)",
  ),
  recipient_address: Yup.string()
    .trim()
    .min(10, "Carrybee needs at least 10 characters")
    .max(200, "At most 200 characters")
    .required("Customer address is required"),
  store_id: Yup.string().required("Select a pickup store"),
  collectable_amount: Yup.number()
    .typeError("COD amount must be a number")
    .min(0, "COD amount cannot be less than 0")
    .max(100000, "COD amount cannot be more than 100000")
    .required("COD amount is required"),
  item_weight: Yup.number()
    .typeError("Weight must be a number")
    .min(1, "Weight must be at least 1 gram")
    .max(25000, "Weight cannot be more than 25000 grams")
    .required("Weight is required"),
  item_quantity: Yup.number()
    .typeError("Quantity must be a number")
    .min(1, "At least 1")
    .max(200, "At most 200"),
  product_description: Yup.string().max(254, "At most 254 characters"),
  special_instruction: Yup.string().max(254, "At most 254 characters"),
});

const getErrorMessage = (error: any) =>
  error?.response?.data?.message || "Error on booking";

/** Strips +880/880 and spaces so the form starts from 01XXXXXXXXX. */
const toLocalPhone = (value?: string) => {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("880")) digits = digits.slice(2);
  return digits;
};

const BookOrderOnCarrybeeModal = ({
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
  const [isResolving, setIsResolving] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const courierId = selectedCourier._id;

  const formik = useFormik({
    initialValues: {
      merchant_order_id: "",
      recipient_name: "",
      recipient_phone: "",
      recipient_secondary_phone: "",
      recipient_address: "",
      city_id: 0,
      zone_id: 0,
      area_id: 0,
      store_id: "",
      delivery_type: 1,
      product_type: 1,
      collectable_amount: 0,
      item_weight: 500,
      item_quantity: 1,
      product_description: "",
      special_instruction: "",
      is_closed_box: false,
    },
    validationSchema,
    onSubmit: async (values) => {
      setIsBooking(true);
      try {
        const response = await axios.post(
          `${BASE_URL_ADMIN}/couriers/parcel/add-new-on-carrybee`,
          {
            courierId,
            merchant_order_id: values.merchant_order_id,
            store_id: values.store_id,
            recipient_name: values.recipient_name.trim(),
            recipient_phone: values.recipient_phone,
            recipient_secondary_phone: values.recipient_secondary_phone || undefined,
            recipient_address: values.recipient_address.trim(),
            city_id: values.city_id || undefined,
            zone_id: values.zone_id || undefined,
            area_id: values.area_id || undefined,
            delivery_type: Number(values.delivery_type),
            product_type: Number(values.product_type),
            collectable_amount: Math.round(Number(values.collectable_amount)),
            item_weight: Math.round(Number(values.item_weight)),
            item_quantity: Math.round(Number(values.item_quantity)) || undefined,
            product_description: values.product_description || undefined,
            special_instruction: values.special_instruction || undefined,
            is_closed_box: values.is_closed_box,
          },
        );

        toast.success("Order booked on Carrybee");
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

  /* ── Lists ─────────────────────────────────────────────────────────── */

  const citiesApi = getCarrybeeCitiesApi(courierId);
  const { data: citiesData, isLoading: isCitiesLoading } = useQuery(
    citiesApi.getKey(),
    citiesApi.api,
    { refetchOnWindowFocus: false, staleTime: 60 * 60 * 1000 },
  );
  const cities = useMemo(() => citiesData?.results ?? [], [citiesData]);

  const cityId = Number(formik.values.city_id) || 0;
  const zoneId = Number(formik.values.zone_id) || 0;

  const zonesApi = getCarrybeeZonesApi(courierId, cityId);
  const { data: zonesData, isFetching: isZonesLoading } = useQuery(
    zonesApi.getKey(),
    zonesApi.api,
    { refetchOnWindowFocus: false, staleTime: 60 * 60 * 1000, enabled: cityId > 0 },
  );
  const zones = useMemo(() => (cityId ? zonesData?.results ?? [] : []), [zonesData, cityId]);

  const areasApi = getCarrybeeAreasApi(courierId, cityId, zoneId);
  const { data: areasData, isFetching: isAreasLoading } = useQuery(
    areasApi.getKey(),
    areasApi.api,
    {
      refetchOnWindowFocus: false,
      staleTime: 60 * 60 * 1000,
      enabled: cityId > 0 && zoneId > 0,
    },
  );
  const areas = useMemo(
    () => (cityId && zoneId ? areasData?.results ?? [] : []),
    [areasData, cityId, zoneId],
  );

  const storesApi = getCarrybeeStoresApi(courierId);
  const { data: storesData, isLoading: isStoresLoading } = useQuery(
    storesApi.getKey(),
    storesApi.api,
    { refetchOnWindowFocus: false },
  );
  const stores = useMemo(
    () => (storesData?.results ?? []).filter((store) => store.is_active !== false),
    [storesData],
  );

  // Type-ahead: wait for a pause in typing before asking Carrybee.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [search]);

  const suggestApi = searchCarrybeeAreasApi(courierId, debouncedSearch);
  const { data: suggestData, isFetching: isSuggesting } = useQuery(
    suggestApi.getKey(),
    suggestApi.api,
    { refetchOnWindowFocus: false, enabled: debouncedSearch.length >= 3 },
  );
  const suggestions = debouncedSearch.length >= 3 ? suggestData?.results ?? [] : [];

  /* ── Prefill ───────────────────────────────────────────────────────── */

  useEffect(() => {
    if (!orderDetails) return;
    const products = orderDetails.products ?? [];
    const quantity = products.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0,
    );
    const description = products
      .map((item) => `${item.name} x${item.quantity ?? 1}`)
      .join(", ")
      .slice(0, 254);

    formik.setValues({
      ...formik.values,
      merchant_order_id: orderDetails.orderId || "",
      recipient_name: orderDetails.name || "",
      recipient_phone: toLocalPhone(orderDetails.phoneNumber),
      recipient_address: orderDetails.deliveryAddress || "",
      collectable_amount: Math.round(Number(orderDetails.dueAmount) || 0),
      item_quantity: Math.min(Math.max(quantity, 1), 200),
      product_description: description,
      special_instruction: (orderDetails.notes?.[0]?.message || "").slice(0, 254),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderDetails]);

  // Preselect the courier's saved store, else Carrybee's default pickup store,
  // else the only store there is.
  useEffect(() => {
    if (formik.values.store_id || !stores.length) return;
    const saved = String(storesData?.defaultStoreId ?? "");
    const preferred =
      stores.find((store) => String(store.id) === saved) ??
      stores.find((store) => store.is_default_pickup_store) ??
      (stores.length === 1 ? stores[0] : undefined);
    if (preferred) formik.setFieldValue("store_id", String(preferred.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stores, storesData?.defaultStoreId]);

  /* ── Location helpers ──────────────────────────────────────────────── */

  const setLocation = (city: number, zone: number, area: number) => {
    formik.setFieldValue("city_id", city || 0);
    formik.setFieldValue("zone_id", zone || 0);
    formik.setFieldValue("area_id", area || 0);
  };

  const pickSuggestion = (item: CarrybeeSuggestion) => {
    setLocation(item.city_id, item.zone_id, item.area_id);
    setSearch("");
    setDebouncedSearch("");
  };

  const detectFromAddress = async () => {
    const query = formik.values.recipient_address.trim();
    if (query.length < 10) {
      toast.error("Write at least 10 characters of the address first");
      return;
    }
    setIsResolving(true);
    try {
      const response = await resolveCarrybeeAddressApi({ courierId, query });
      const found = response?.result;
      if (found?.city_id && found?.zone_id) {
        setLocation(found.city_id, found.zone_id, 0);
        toast.success("City and zone filled in from the address");
      } else {
        toast.error("Carrybee could not read a location from this address");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsResolving(false);
    }
  };

  const fieldError = (key: keyof typeof formik.values) =>
    (formik.touched[key] || formik.submitCount > 0) && (formik.errors[key] as string | undefined);

  return (
    <form onSubmit={formik.handleSubmit} className="flex min-h-0 flex-1 flex-col">
      {/* Scrollable body */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <Section title="Customer Info">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Order ID"
              value={formik.values.merchant_order_id}
              onChange={(v) => formik.setFieldValue("merchant_order_id", v)}
              error={fieldError("merchant_order_id")}
            />
            <Field
              label="Customer Name"
              value={formik.values.recipient_name}
              onChange={(v) => formik.setFieldValue("recipient_name", v)}
              error={fieldError("recipient_name")}
            />
            <Field
              label="Phone"
              value={formik.values.recipient_phone}
              onChange={(v) => formik.setFieldValue("recipient_phone", v.replace(/\D/g, ""))}
              inputMode="numeric"
              error={fieldError("recipient_phone")}
            />
            <Field
              label="Secondary Phone"
              value={formik.values.recipient_secondary_phone}
              onChange={(v) =>
                formik.setFieldValue("recipient_secondary_phone", v.replace(/\D/g, ""))
              }
              inputMode="numeric"
              placeholder="Optional"
              error={fieldError("recipient_secondary_phone")}
            />
            <Field
              label="COD Amount"
              value={String(formik.values.collectable_amount)}
              onChange={(v) => formik.setFieldValue("collectable_amount", v)}
              inputMode="numeric"
              error={fieldError("collectable_amount")}
            />
            <div className="sm:col-span-2">
              <TextAreaField
                label="Delivery Address"
                value={formik.values.recipient_address}
                onChange={(v) => formik.setFieldValue("recipient_address", v)}
                error={fieldError("recipient_address")}
              />
            </div>
          </div>
        </Section>

        <Section title="Location">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative sm:col-span-2">
              <Field
                label="Find area"
                value={search}
                onChange={setSearch}
                placeholder={
                  orderDetails?.district
                    ? `Type an area, zone or city (customer district: ${orderDetails.district})`
                    : "Type an area, zone or city (3+ letters)"
                }
              />
              {search.trim().length >= 3 ? (
                <div className="absolute left-0 right-0 z-10 mt-1 max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                  {isSuggesting && !suggestions.length ? (
                    <p className="px-3 py-2 text-xs text-gray-500">Searching…</p>
                  ) : suggestions.length ? (
                    suggestions.map((item) => (
                      <button
                        type="button"
                        key={`${item.city_id}-${item.zone_id}-${item.area_id}`}
                        onClick={() => pickSuggestion(item)}
                        className="block w-full px-3 py-2 text-left text-sm hover:bg-blue-50"
                      >
                        <span className="font-medium text-gray-800">{item.area_name}</span>
                        <span className="text-gray-500">
                          {" "}
                          — {item.zone_name}, {item.city_name}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-2 text-xs text-gray-500">No matching area</p>
                  )}
                </div>
              ) : null}
            </div>

            <SelectField
              label="City"
              value={String(cityId || "")}
              onChange={(v) => setLocation(Number(v), 0, 0)}
              options={[
                { value: "", label: isCitiesLoading ? "Loading..." : "Select city" },
                ...cities.map((city) => ({ value: String(city.id), label: city.name })),
              ]}
            />
            <SelectField
              label="Zone"
              value={String(zoneId || "")}
              onChange={(v) => setLocation(cityId, Number(v), 0)}
              disabled={!cityId}
              options={[
                {
                  value: "",
                  label: !cityId ? "Select a city first" : isZonesLoading ? "Loading..." : "Select zone",
                },
                ...zones.map((zone) => ({ value: String(zone.id), label: zone.name })),
              ]}
            />
            <SelectField
              label="Area (optional)"
              value={String(formik.values.area_id || "")}
              onChange={(v) => formik.setFieldValue("area_id", Number(v) || 0)}
              disabled={!zoneId}
              options={[
                {
                  value: "",
                  label: !zoneId ? "Select a zone first" : isAreasLoading ? "Loading..." : "Any area",
                },
                ...areas.map((area) => ({ value: String(area.id), label: area.name })),
              ]}
            />
            <div className="flex items-end">
              <button
                type="button"
                onClick={detectFromAddress}
                disabled={isResolving}
                className="w-full rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-100 disabled:opacity-60"
              >
                {isResolving ? "Reading address…" : "Detect city & zone from address"}
              </button>
            </div>
            {!cityId || !zoneId ? (
              <p className="text-xs text-amber-600 sm:col-span-2">
                No city/zone picked — Carrybee will be asked to read it from the
                address when you book.
              </p>
            ) : null}
          </div>
        </Section>

        <Section title="Pickup & Parcel">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <SelectField
                label="Pickup Store"
                value={formik.values.store_id}
                onChange={(v) => formik.setFieldValue("store_id", v)}
                options={[
                  {
                    value: "",
                    label: isStoresLoading
                      ? "Loading..."
                      : stores.length
                        ? "Select pickup store"
                        : "No store found — create one in Carrybee",
                  },
                  ...stores.map((store) => ({
                    value: String(store.id),
                    label: `${store.name}${store.is_default_pickup_store ? " (default)" : ""}${
                      store.is_approved === false ? " — not approved yet" : ""
                    }`,
                  })),
                ]}
                error={fieldError("store_id")}
              />
            </div>
            <SelectField
              label="Delivery Type"
              value={String(formik.values.delivery_type)}
              onChange={(v) => formik.setFieldValue("delivery_type", Number(v))}
              options={[
                { value: "1", label: "Normal" },
                { value: "2", label: "Express" },
              ]}
            />
            <SelectField
              label="Product Type"
              value={String(formik.values.product_type)}
              onChange={(v) => formik.setFieldValue("product_type", Number(v))}
              options={[
                { value: "1", label: "Parcel" },
                { value: "2", label: "Book" },
                { value: "3", label: "Document" },
              ]}
            />
            <Field
              label="Weight (grams)"
              value={String(formik.values.item_weight)}
              onChange={(v) => formik.setFieldValue("item_weight", v)}
              inputMode="numeric"
              error={fieldError("item_weight")}
            />
            <Field
              label="Item Quantity"
              value={String(formik.values.item_quantity)}
              onChange={(v) => formik.setFieldValue("item_quantity", v)}
              inputMode="numeric"
              error={fieldError("item_quantity")}
            />
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={formik.values.is_closed_box}
                onChange={(e) => formik.setFieldValue("is_closed_box", e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              Closed box (customer cannot open the parcel before paying)
            </label>
            <div className="sm:col-span-2">
              <TextAreaField
                label="Product Description"
                value={formik.values.product_description}
                onChange={(v) => formik.setFieldValue("product_description", v)}
                placeholder="Optional"
                error={fieldError("product_description")}
              />
            </div>
            <div className="sm:col-span-2">
              <TextAreaField
                label="Special Instruction"
                value={formik.values.special_instruction}
                onChange={(v) => formik.setFieldValue("special_instruction", v)}
                placeholder="Optional"
                error={fieldError("special_instruction")}
              />
            </div>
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
            "Book on Carrybee"
          )}
        </button>
      </div>
    </form>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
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
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string | false;
  disabled?: boolean;
}) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
    <span>{label}</span>
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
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

export default BookOrderOnCarrybeeModal;

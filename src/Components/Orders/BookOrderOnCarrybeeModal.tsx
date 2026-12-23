import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  getCarrybeeAreasApi,
  getCarrybeeCitiesApi,
  getCarrybeeStoresApi,
  getCarrybeeZonesApi,
  resolveCarrybeeAddressApi,
  searchCarrybeeAreasApi,
} from "@/services/courierServices";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import {
  Alert,
  Button,
  Checkbox,
  Combobox,
  SelectField,
  TextAreaField,
  TextField,
} from "../ui";
import CourierBookingLayout, { BookingSection } from "./CourierBookingLayout";
import {
  bookingField,
  CourierFormProps,
  getBookingErrorMessage,
} from "./courierBookingHelpers";
import { useBookedOrder } from "./useBookedOrder";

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
}: CourierFormProps) => {
  const finishBooking = useBookedOrder(handleClose);
  const [isBooking, setIsBooking] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [search, setSearch] = useState("");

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
        await finishBooking(response?.data?.result);
      } catch (error) {
        console.log(error);
        toast.error(getBookingErrorMessage(error));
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

  const suggestApi = searchCarrybeeAreasApi(courierId, search);
  const { data: suggestData, isFetching: isSuggesting } = useQuery(
    suggestApi.getKey(),
    suggestApi.api,
    { refetchOnWindowFocus: false, enabled: search.length >= 3 },
  );
  const suggestions = search.length >= 3 ? suggestData?.results ?? [] : [];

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

  const pickSuggestion = (key: string) => {
    const [city, zone, area] = key.split("-").map(Number);
    setLocation(city, zone, area);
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
      toast.error(getBookingErrorMessage(error));
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <CourierBookingLayout
      orderDetails={orderDetails}
      onSubmit={formik.handleSubmit}
      onClose={handleClose}
      isBooking={isBooking}
      submitLabel="Book on Carrybee"
    >
      <BookingSection title="Recipient">
        <TextField
          label="Recipient name"
          required
          {...bookingField(formik, "recipient_name")}
        />
        <TextField
          label="Phone"
          required
          inputMode="numeric"
          {...bookingField(formik, "recipient_phone")}
          onChange={(event) =>
            formik.setFieldValue(
              "recipient_phone",
              event.target.value.replace(/\D/g, ""),
            )
          }
        />
        <TextAreaField
          label="Delivery address"
          required
          rows={3}
          className="sm:col-span-full"
          {...bookingField(formik, "recipient_address")}
        />
        <TextField
          label="Secondary phone"
          inputMode="numeric"
          placeholder="Optional"
          {...bookingField(formik, "recipient_secondary_phone")}
          onChange={(event) =>
            formik.setFieldValue(
              "recipient_secondary_phone",
              event.target.value.replace(/\D/g, ""),
            )
          }
        />
      </BookingSection>

      <BookingSection title="Location">
        <Combobox
          label="Find area"
          className="sm:col-span-full"
          placeholder="Type an area, zone or city (3 or more letters)"
          helper={
            orderDetails?.district
              ? `Customer district: ${orderDetails.district}`
              : "Fills in the city, zone and area below."
          }
          value=""
          options={suggestions.map((item) => ({
            value: `${item.city_id}-${item.zone_id}-${item.area_id}`,
            label: item.area_name,
            description: `${item.zone_name}, ${item.city_name}`,
          }))}
          onSearch={setSearch}
          loading={isSuggesting && !suggestions.length}
          emptyText={
            search.length < 3 ? "Type 3 or more letters" : "No matching area"
          }
          onChange={pickSuggestion}
        />
        <Combobox
          label="City"
          placeholder="Choose a city"
          loading={isCitiesLoading}
          clearable
          value={String(cityId || "")}
          options={cities.map((city) => ({
            value: String(city.id),
            label: city.name,
          }))}
          onChange={(value) => setLocation(Number(value), 0, 0)}
        />
        <Combobox
          label="Zone"
          placeholder={cityId ? "Choose a zone" : "Choose a city first"}
          disabled={!cityId}
          loading={isZonesLoading}
          clearable
          value={String(zoneId || "")}
          options={zones.map((zone) => ({
            value: String(zone.id),
            label: zone.name,
          }))}
          onChange={(value) => setLocation(cityId, Number(value), 0)}
        />
        <Combobox
          label="Area"
          placeholder={zoneId ? "Any area" : "Choose a zone first"}
          disabled={!zoneId}
          loading={isAreasLoading}
          clearable
          value={String(formik.values.area_id || "")}
          options={areas.map((area) => ({
            value: String(area.id),
            label: area.name,
          }))}
          onChange={(value) =>
            formik.setFieldValue("area_id", Number(value) || 0)
          }
        />
        <Button
          className="self-end"
          onClick={detectFromAddress}
          loading={isResolving}
        >
          Read city and zone from address
        </Button>
        {!cityId || !zoneId ? (
          <Alert tone="warning" className="sm:col-span-full">
            No city or zone chosen. Carrybee will be asked to read it from the
            address when you book.
          </Alert>
        ) : null}
      </BookingSection>

      <BookingSection title="Parcel">
        <TextField
          label="Amount to collect"
          required
          trailing="৳"
          inputMode="numeric"
          {...bookingField(formik, "collectable_amount")}
        />
        <SelectField
          label="Pickup store"
          required
          options={[
            {
              value: "",
              label: isStoresLoading
                ? "Loading…"
                : stores.length
                  ? "Choose a pickup store"
                  : "No store found. Create one in Carrybee",
            },
            ...stores.map((store) => ({
              value: String(store.id),
              label: `${store.name}${store.is_default_pickup_store ? " (default)" : ""}${
                store.is_approved === false ? ", not approved yet" : ""
              }`,
            })),
          ]}
          {...bookingField(formik, "store_id")}
        />
        <SelectField
          label="Delivery type"
          options={[
            { value: "1", label: "Normal" },
            { value: "2", label: "Express" },
          ]}
          {...bookingField(formik, "delivery_type")}
        />
        <SelectField
          label="Product type"
          options={[
            { value: "1", label: "Parcel" },
            { value: "2", label: "Book" },
            { value: "3", label: "Document" },
          ]}
          {...bookingField(formik, "product_type")}
        />
        <TextField
          label="Weight"
          required
          trailing="grams"
          inputMode="numeric"
          {...bookingField(formik, "item_weight")}
        />
        <TextField
          label="Quantity"
          inputMode="numeric"
          {...bookingField(formik, "item_quantity")}
        />
        <TextField
          label="Order ID"
          required
          {...bookingField(formik, "merchant_order_id")}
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
          label="Product description"
          rows={2}
          className="sm:col-span-full"
          placeholder="Optional"
          {...bookingField(formik, "product_description")}
        />
        <TextAreaField
          label="Special instruction"
          rows={2}
          className="sm:col-span-full"
          placeholder="Optional"
          {...bookingField(formik, "special_instruction")}
        />
      </BookingSection>
    </CourierBookingLayout>
  );
};

export default BookOrderOnCarrybeeModal;

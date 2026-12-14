import {
  ContextDataType,
  DataContext,
  PathaoCityType,
} from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import {
  AddressParseResponse,
  ParsedAddress,
} from "@/Types/pathaoApiResponseTypes";
import { SingleProductOfOrderOrCheckout } from "@/Types/public-types";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { Document, pdf } from "@react-pdf/renderer";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import { useCallback, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import { SingleCourier } from "@/services/courierServices";
import AdminCustomDropdown from "../ReusableComponents/AdminCustomDropdown";
import Modal from "../ReusableComponents/Modal/Modal";
import SinglePage from "../ReusableComponents/PDF/SinglePage";

const itemTypes = [
  { id: 1, name: "Document" },
  { id: 2, name: "Parcel" },
];
const deliveryTypes = [
  { id: 48, name: "Normal Delivery" },
  { id: 12, name: "On Demand Delivery" },
];

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  phone: Yup.string().required("Phone number is required").min(11).max(11),
  deliveryAddress: Yup.string().required("Address is required"),
  city: Yup.string().required("City is required"),
  zone: Yup.string().required("Zone is required"),
  deliveryType: Yup.string().required("Delivery Type is required"),
  itemType: Yup.string().required("Item Type is required"),
  quantity: Yup.string().required("Quantity is required"),
  weight: Yup.string().required("weight is required"),
  amountToCollect: Yup.string().required("amount To Collect is required"),
});

const BookOrderOnPathaoModal = ({
  orderDetails,
  handleClose,
  selectedCourier,
}: {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
  selectedCourier: SingleCourier;
}) => {
  const queryClient = useQueryClient();
  const { pathaoCities, userDetails, loadPathaoCities }: ContextDataType =
    useContext(DataContext);
  const [zones, setZones] = useState<any[]>();
  const [areas, setAreas] = useState<any[]>();
  const [isBooking, setIsBooking] = useState<boolean>(false);
  const [isZonesLoading, setIsZonesLoading] = useState<boolean>(false);
  const [isAreasLoading, setIsAreasLoading] = useState<boolean>(false);
  const [parsedAddress, setParsedAddress] = useState<ParsedAddress>();
  const [pathaoAccessToken, setPathaoAccessToken] = useState<string>(
    Cookies.get("pathao_access_token") ?? "",
  );

  const getPathaoAccessToken = useCallback(
    async (forceRefresh = false) => {
      if (!forceRefresh && pathaoAccessToken) {
        return pathaoAccessToken;
      }

      if (!selectedCourier?._id) {
        throw new Error("Pathao courier id is missing");
      }

      const response = await axios.get(`${BASE_URL_ADMIN}/pathao/getTokens`, {
        params: {
          courierId: selectedCourier._id,
        },
      });

      const token =
        response?.data?.result?.access_token ||
        response?.data?.result?.token ||
        response?.data?.result?.data?.access_token ||
        "";

      if (!token) {
        throw new Error("Pathao access token was not returned from server");
      }

      Cookies.set("pathao_access_token", token);
      setPathaoAccessToken(token);
      return token;
    },
    [pathaoAccessToken, selectedCourier?._id],
  );

  useEffect(() => {
    getPathaoAccessToken().catch((error) => {
      console.error(error);
      toast.error("Unable to generate Pathao token");
    });
  }, [getPathaoAccessToken]);

  useEffect(() => {
    if (!pathaoAccessToken) {
      return;
    }

    loadPathaoCities(pathaoAccessToken).catch((error: unknown) => {
      console.error(error);
      toast.error("Unable to load Pathao cities");
    });
  }, [loadPathaoCities, pathaoAccessToken]);

  const formik = useFormik({
    initialValues: {
      name: "",
      phone: "",
      zipCode: "",
      deliveryAddress: "",
      note: "",
      city: "",
      zone: "",
      area: "",
      deliveryType: 48,
      itemType: 2,
      quantity: 0,
      weight: 0.5,
      amountToCollect: 0,
      description: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      setIsBooking(true);
      let accessToken = "";

      try {
        accessToken = await getPathaoAccessToken();
      } catch (error) {
        console.error(error);
        setIsBooking(false);
        toast.error("Unable to generate Pathao token");
        return;
      }

      const orderData = {
        courierId: selectedCourier?._id,
        access_token: accessToken,
        merchant_order_id: orderDetails?.orderId,
        recipient_name: values.name,
        recipient_phone: values.phone,
        recipient_address: values.deliveryAddress,
        recipient_city: Number(values.city),
        recipient_zone: Number(values.zone),
        recipient_area: Number(values.area),
        delivery_type: Number(values.deliveryType),
        item_type: Number(values.itemType),
        special_instruction: values.note,
        item_quantity: values.quantity,
        item_weight: values.weight,
        amount_to_collect: values.amountToCollect,
        item_description: values.description,
        storeId: selectedCourier?.storeId,
      };

      try {
        const res = await axios.post(
          `${BASE_URL_ADMIN}/pathao/addNewOrderInPathao`,
          orderData,
        );
        toast.success("Order booked successfully");
        const blob = await pdf(
          <Document>
            <SinglePage
              orderDetails={res?.data?.result}
              userDetails={userDetails}
            />
          </Document>,
        ).toBlob();

        const url = URL.createObjectURL(blob);
        window.open(url);
        queryClient.invalidateQueries();
        handleClose();
      } catch (error) {
        setIsBooking(false);
        toast.error("Error on booking");
      }
    },
  });

  useEffect(() => {
    if (!orderDetails) return;

    let quantity = 0;
    let description = "";
    orderDetails.products.map(
      (single: SingleProductOfOrderOrCheckout, index: number) => {
        quantity += single.quantity;
        description += `${index + 1} ) ${single.name} - ${single.discountPrice} \n`;
      },
    );
    formik.setFieldValue("name", orderDetails?.name);
    formik.setFieldValue("phone", orderDetails?.phoneNumber);
    formik.setFieldValue("deliveryAddress", orderDetails?.deliveryAddress);
    formik.setFieldValue("note", orderDetails?.notes[0]?.message);
    formik.setFieldValue("amountToCollect", orderDetails?.dueAmount);
    formik.setFieldValue("quantity", quantity);
    formik.setFieldValue("description", description);
  }, [orderDetails]);

  const handleGetZone = async () => {
    setIsZonesLoading(true);
    try {
      const accessToken = await getPathaoAccessToken();
      const resp = await axios.post(`${BASE_URL_ADMIN}/pathao/getPathaoZones`, {
        access_token: accessToken,
        city: formik.values.city,
      });
      setZones(resp.data?.results);
      setIsZonesLoading(false);
      toast.success("Zones loaded");
    } catch (error) {
      console.log(error);
      setIsZonesLoading(false);
      toast.error("Error loading zones");
    }
  };

  useEffect(() => {
    if (formik.values.city) {
      handleGetZone();
    }
  }, [formik.values.city]);

  const handleGetAreaList = async () => {
    setIsAreasLoading(true);
    try {
      const accessToken = await getPathaoAccessToken();
      const resp = await axios.post(`${BASE_URL_ADMIN}/pathao/getPathaoAreas`, {
        access_token: accessToken,
        zone: formik.values.zone,
      });
      setAreas(resp.data?.results);
      setIsAreasLoading(false);
      toast.success("Areas loaded");
    } catch (error) {
      console.log(error);
      setIsAreasLoading(false);
      toast.error("Error loading areas");
    }
  };

  useEffect(() => {
    if (formik.values.zone) {
      handleGetAreaList();
    }
  }, [formik.values.zone]);

  useEffect(() => {
    handleGetAddressParser();
  }, [orderDetails]);

  const handleGetAddressParser = async () => {
    try {
      const accessToken = await getPathaoAccessToken();
      const res = await axios.post<AddressParseResponse>(
        `${BASE_URL_ADMIN}/pathao/address-parse`,
        {
          address: orderDetails?.deliveryAddress,
          phoneNumber: orderDetails?.phoneNumber,
          access_token: accessToken,
        },
      );
      setParsedAddress(res.data.result);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <form
        onSubmit={formik.handleSubmit}
        className="flex min-h-0 flex-1 flex-col"
      >
        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">

          {/* Section: Recipient */}
          <Section title="Recipient Info">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                label="Full Name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && formik.errors.name}
              />
              <Field
                label="Phone Number"
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && formik.errors.phone}
                numeric
              />
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Delivery Address"
                  name="deliveryAddress"
                  value={formik.values.deliveryAddress}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.deliveryAddress && formik.errors.deliveryAddress}
                />
              </div>
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Note (optional)"
                  name="note"
                  value={formik.values.note}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Special instructions for the courier"
                />
              </div>
            </div>
          </Section>

          {/* Section: Location */}
          <Section title="Location">
            {/* Address suggestion row */}
            <div className="mb-3 flex flex-col gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-blue-700">AI Suggestion</p>
                <p className="truncate text-sm text-blue-900">
                  {parsedAddress?.district_name
                    ? `${parsedAddress.district_name} › ${parsedAddress.zone_name} › ${parsedAddress.area_name}`
                    : "No suggestion yet — click Parse Address"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleGetAddressParser}
                  className="whitespace-nowrap rounded-lg border border-blue-300 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  Parse Address
                </button>
                <button
                  type="button"
                  onClick={() => {
                    formik.setFieldValue("city", parsedAddress?.district_id);
                    formik.setFieldValue("zone", parsedAddress?.zone_id);
                    formik.setFieldValue("area", parsedAddress?.area_id);
                  }}
                  disabled={!parsedAddress?.district_id}
                  className="whitespace-nowrap rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40"
                >
                  Apply
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <AdminCustomDropdown
                label="City"
                name="city"
                handleChange={formik.handleChange}
                handleBlur={formik.handleBlur}
                value={String(formik.values.city ?? "")}
                options={
                  pathaoCities?.map((city: PathaoCityType) => ({
                    label: city.city_name,
                    value: String(city.city_id),
                  })) ?? []
                }
                placeHolder="Select City"
                isTouched={formik.touched.city}
                error={formik.errors.city as string | undefined}
              />
              <AdminCustomDropdown
                label="Zone"
                name="zone"
                handleChange={formik.handleChange}
                handleBlur={formik.handleBlur}
                value={String(formik.values.zone ?? "")}
                options={
                  zones?.map(
                    (zone: { zone_id: string | number; zone_name: string }) => ({
                      label: zone.zone_name,
                      value: String(zone.zone_id),
                    }),
                  ) ?? []
                }
                placeHolder="Select Zone"
                isTouched={formik.touched.zone}
                error={formik.errors.zone as string | undefined}
              />
              <AdminCustomDropdown
                label="Area"
                name="area"
                handleChange={formik.handleChange}
                handleBlur={formik.handleBlur}
                value={String(formik.values.area ?? "")}
                options={
                  areas?.map(
                    (area: { area_id: string | number; area_name: string }) => ({
                      label: area.area_name,
                      value: String(area.area_id),
                    }),
                  ) ?? []
                }
                placeHolder="Select Area"
                isTouched={formik.touched.area}
                error={formik.errors.area as string | undefined}
              />
            </div>
          </Section>

          {/* Section: Order Details */}
          <Section title="Order Details">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                label="Delivery Type"
                name="deliveryType"
                value={String(formik.values.deliveryType)}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.deliveryType && formik.errors.deliveryType}
              >
                {deliveryTypes.map((d) => (
                  <option value={d.id} key={d.id}>{d.name}</option>
                ))}
              </SelectField>
              <SelectField
                label="Item Type"
                name="itemType"
                value={String(formik.values.itemType)}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.itemType && formik.errors.itemType}
              >
                {itemTypes.map((t) => (
                  <option value={t.id} key={t.id}>{t.name}</option>
                ))}
              </SelectField>
              <Field
                label="Quantity"
                name="quantity"
                value={String(formik.values.quantity)}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.quantity && formik.errors.quantity}
                numeric
              />
              <Field
                label="Weight (kg)"
                name="weight"
                value={String(formik.values.weight)}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.weight && formik.errors.weight}
                numeric
              />
              <div className="sm:col-span-2">
                <Field
                  label="Amount to Collect (BDT)"
                  name="amountToCollect"
                  value={String(formik.values.amountToCollect)}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.amountToCollect && formik.errors.amountToCollect}
                  numeric
                />
              </div>
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Product Description"
                  name="description"
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  helperText="Auto-filled from products — you can edit this."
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
            disabled={Boolean(orderDetails?.courierTracking) || isBooking}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {isBooking ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Booking...
              </>
            ) : orderDetails?.courierTracking ? (
              "Already Booked"
            ) : (
              "Book on Pathao"
            )}
          </button>
        </div>
      </form>

      <Modal showModal={isZonesLoading} setShowModal={setIsZonesLoading}>
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-white px-10 py-12 shadow-2xl">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-sm font-semibold text-gray-700">Loading zones...</p>
        </div>
      </Modal>
      <Modal showModal={isAreasLoading} setShowModal={setIsAreasLoading}>
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-white px-10 py-12 shadow-2xl">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-sm font-semibold text-gray-700">Loading areas...</p>
        </div>
      </Modal>
    </>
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
  name,
  value,
  onChange,
  onBlur,
  error,
  numeric,
  placeholder,
  helperText,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  error?: string | false;
  numeric?: boolean;
  placeholder?: string;
  helperText?: string;
}) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
    <span>{label}</span>
    <input
      type="text"
      id={name}
      name={name}
      value={value}
      inputMode={numeric ? "numeric" : undefined}
      placeholder={placeholder}
      onChange={onChange}
      onBlur={onBlur}
      className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
      onKeyDown={(e) => {
        if (
          numeric &&
          !/[\d\b.]/.test(e.key) &&
          !["ArrowLeft", "ArrowRight", "Backspace", "Tab"].includes(e.key)
        ) {
          e.preventDefault();
        }
      }}
    />
    {helperText ? <span className="text-xs text-gray-400">{helperText}</span> : null}
    {error ? <span className="text-xs text-red-500">{error}</span> : null}
  </label>
);

const TextAreaField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  helperText,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
  error?: string | false;
  placeholder?: string;
  helperText?: string;
}) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
    <span>{label}</span>
    <textarea
      id={name}
      name={name}
      value={value}
      placeholder={placeholder}
      onChange={onChange}
      onBlur={onBlur}
      rows={3}
      className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
    />
    {helperText ? <span className="text-xs text-gray-400">{helperText}</span> : null}
    {error ? <span className="text-xs text-red-500">{error}</span> : null}
  </label>
);

const SelectField = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  children,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur: (event: React.FocusEvent<HTMLSelectElement>) => void;
  error?: string | false;
  children: React.ReactNode;
}) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
    <span>{label}</span>
    <select
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
    >
      {children}
    </select>
    {error ? <span className="text-xs text-red-500">{error}</span> : null}
  </label>
);

export default BookOrderOnPathaoModal;

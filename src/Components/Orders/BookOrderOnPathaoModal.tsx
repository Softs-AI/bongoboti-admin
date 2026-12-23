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
import { Button } from "../ui";
import {
  BookingFooter,
  FieldMessage,
  Section,
} from "./CourierBookingFields";
import {
  bookingBodyClass,
  bookingControlClass,
  bookingFormClass,
  bookingLabelClass,
} from "./courierBookingStyles";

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
        className={bookingFormClass}
      >
        <div className={bookingBodyClass}>

          <Section title="Recipient">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field
                label="Recipient name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && formik.errors.name}
              />
              <Field
                label="Phone"
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && formik.errors.phone}
                numeric
              />
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Delivery address"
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

          <Section title="Location">
            {/* Address suggestion row */}
            <div className="mb-4 flex flex-col gap-2 rounded-md bg-gray-50 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs text-gray-500">
                  Suggested from the address
                </p>
                <p className="truncate text-sm text-gray-900">
                  {parsedAddress?.district_name
                    ? `${parsedAddress.district_name}, ${parsedAddress.zone_name}, ${parsedAddress.area_name}`
                    : "No suggestion yet"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleGetAddressParser}>
                  Read address
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    formik.setFieldValue("city", parsedAddress?.district_id);
                    formik.setFieldValue("zone", parsedAddress?.zone_id);
                    formik.setFieldValue("area", parsedAddress?.area_id);
                  }}
                  disabled={!parsedAddress?.district_id}
                >
                  Apply
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-3">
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

          <Section title="Parcel">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                label="Delivery type"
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
                label="Item type"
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
                  label="COD amount (৳)"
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
                  label="Product description"
                  name="description"
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  helperText="Auto-filled from products. You can edit this."
                />
              </div>
            </div>
          </Section>
        </div>

        <BookingFooter
          onClose={handleClose}
          isBooking={isBooking}
          disabled={Boolean(orderDetails?.courierTracking)}
          submitLabel={
            orderDetails?.courierTracking ? "Already booked" : "Book on Pathao"
          }
        />
      </form>

      <Modal showModal={isZonesLoading} setShowModal={setIsZonesLoading}>
        <LoadingNotice text="Loading zones..." />
      </Modal>
      <Modal showModal={isAreasLoading} setShowModal={setIsAreasLoading}>
        <LoadingNotice text="Loading areas..." />
      </Modal>
    </>
  );
};

const LoadingNotice = ({ text }: { text: string }) => (
  <div
    role="status"
    className="flex items-center gap-3 rounded-2xl bg-surface p-6 text-sm text-gray-700 shadow-dialog"
  >
    <span
      aria-hidden
      className="size-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
    />
    {text}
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
  <label className={bookingLabelClass}>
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
      className={bookingControlClass(Boolean(error))}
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
    <FieldMessage error={error} helperText={helperText} />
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
  <label className={bookingLabelClass}>
    <span>{label}</span>
    <textarea
      id={name}
      name={name}
      value={value}
      placeholder={placeholder}
      onChange={onChange}
      onBlur={onBlur}
      rows={3}
      className={bookingControlClass(Boolean(error), "py-2")}
    />
    <FieldMessage error={error} helperText={helperText} />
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
  <label className={bookingLabelClass}>
    <span>{label}</span>
    <select
      id={name}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={bookingControlClass(Boolean(error))}
    >
      {children}
    </select>
    <FieldMessage error={error} />
  </label>
);

export default BookOrderOnPathaoModal;

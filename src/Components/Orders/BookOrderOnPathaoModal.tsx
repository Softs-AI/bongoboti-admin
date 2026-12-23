import {
  ContextDataType,
  DataContext,
  PathaoCityType,
} from "@/Context/DataProvider";
import {
  AddressParseResponse,
  ParsedAddress,
} from "@/Types/pathaoApiResponseTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import { useCallback, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import { Button, Combobox, SelectField, TextAreaField, TextField } from "../ui";
import CourierBookingLayout, { BookingSection } from "./CourierBookingLayout";
import {
  bookingError,
  bookingField,
  CourierFormProps,
  digitsOnly,
} from "./courierBookingHelpers";
import { useBookedOrder } from "./useBookedOrder";

const ITEM_TYPES = [
  { value: "1", label: "Document" },
  { value: "2", label: "Parcel" },
];
const DELIVERY_TYPES = [
  { value: "48", label: "Normal delivery" },
  { value: "12", label: "On demand delivery" },
];

interface PathaoZone {
  zone_id: string | number;
  zone_name: string;
}
interface PathaoArea {
  area_id: string | number;
  area_name: string;
}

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
}: CourierFormProps) => {
  const finishBooking = useBookedOrder(handleClose);
  const { pathaoCities, loadPathaoCities }: ContextDataType =
    useContext(DataContext);
  const [zones, setZones] = useState<PathaoZone[]>();
  const [areas, setAreas] = useState<PathaoArea[]>();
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
        await finishBooking(res?.data?.result);
      } catch {
        setIsBooking(false);
        toast.error("Error on booking");
      }
    },
  });

  useEffect(() => {
    if (!orderDetails) return;

    let quantity = 0;
    let description = "";
    orderDetails.products.forEach((single, index) => {
      quantity += single.quantity;
      description += `${index + 1} ) ${single.name} - ${single.discountPrice} \n`;
    });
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

  const suggestedLocation = parsedAddress?.district_name
    ? [
        parsedAddress.district_name,
        parsedAddress.zone_name,
        parsedAddress.area_name,
      ]
        .filter(Boolean)
        .join(", ")
    : "";
  const isAlreadyBooked = Boolean(orderDetails?.courierTracking);

  return (
    <CourierBookingLayout
      orderDetails={orderDetails}
      onSubmit={formik.handleSubmit}
      onClose={handleClose}
      isBooking={isBooking}
      disabled={isAlreadyBooked}
      submitLabel={isAlreadyBooked ? "Already booked" : "Book on Pathao"}
    >
      <BookingSection title="Recipient">
        <TextField
          label="Recipient name"
          required
          {...bookingField(formik, "name")}
        />
        <TextField
          label="Phone"
          required
          inputMode="numeric"
          onKeyDown={digitsOnly}
          {...bookingField(formik, "phone")}
        />
        <TextAreaField
          label="Delivery address"
          required
          rows={3}
          className="sm:col-span-full"
          {...bookingField(formik, "deliveryAddress")}
        />
        <TextAreaField
          label="Note"
          rows={2}
          className="sm:col-span-full"
          placeholder="Special instructions for the courier"
          {...bookingField(formik, "note")}
        />
      </BookingSection>

      <BookingSection title="Location">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-gray-50 px-3 py-2.5 sm:col-span-full">
          <div className="min-w-0">
            <p className="text-xs text-gray-500">Suggested from the address</p>
            <p className="text-sm break-words text-gray-900">
              {suggestedLocation || "No suggestion yet"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleGetAddressParser}>
              Read address
            </Button>
            <Button
              size="sm"
              disabled={!parsedAddress?.district_id}
              onClick={() => {
                formik.setFieldValue("city", parsedAddress?.district_id);
                formik.setFieldValue("zone", parsedAddress?.zone_id);
                formik.setFieldValue("area", parsedAddress?.area_id);
              }}
            >
              Use suggestion
            </Button>
          </div>
        </div>
        <Combobox
          label="City"
          required
          name="city"
          placeholder="Choose a city"
          value={String(formik.values.city ?? "")}
          options={(pathaoCities ?? []).map((city: PathaoCityType) => ({
            value: String(city.city_id),
            label: city.city_name,
          }))}
          onChange={(value) => formik.setFieldValue("city", value)}
          onBlur={() => formik.setFieldTouched("city")}
          error={bookingError(formik, "city")}
        />
        <Combobox
          label="Zone"
          required
          name="zone"
          placeholder={formik.values.city ? "Choose a zone" : "Choose a city first"}
          loading={isZonesLoading}
          value={String(formik.values.zone ?? "")}
          valueLabel={parsedAddress?.zone_name}
          options={(zones ?? []).map((zone) => ({
            value: String(zone.zone_id),
            label: zone.zone_name,
          }))}
          onChange={(value) => formik.setFieldValue("zone", value)}
          onBlur={() => formik.setFieldTouched("zone")}
          error={bookingError(formik, "zone")}
        />
        <Combobox
          label="Area"
          name="area"
          placeholder={formik.values.zone ? "Choose an area" : "Choose a zone first"}
          loading={isAreasLoading}
          value={String(formik.values.area ?? "")}
          valueLabel={parsedAddress?.area_name}
          options={(areas ?? []).map((area) => ({
            value: String(area.area_id),
            label: area.area_name,
          }))}
          onChange={(value) => formik.setFieldValue("area", value)}
          onBlur={() => formik.setFieldTouched("area")}
          error={bookingError(formik, "area")}
        />
      </BookingSection>

      <BookingSection title="Parcel">
        <TextField
          label="Amount to collect"
          required
          trailing="৳"
          inputMode="numeric"
          onKeyDown={digitsOnly}
          {...bookingField(formik, "amountToCollect")}
        />
        <SelectField
          label="Delivery type"
          required
          options={DELIVERY_TYPES}
          {...bookingField(formik, "deliveryType")}
        />
        <TextField
          label="Quantity"
          required
          inputMode="numeric"
          onKeyDown={digitsOnly}
          {...bookingField(formik, "quantity")}
        />
        <TextField
          label="Weight"
          required
          trailing="kg"
          inputMode="decimal"
          onKeyDown={digitsOnly}
          {...bookingField(formik, "weight")}
        />
        <SelectField
          label="Item type"
          required
          options={ITEM_TYPES}
          {...bookingField(formik, "itemType")}
        />
        <TextAreaField
          label="Product description"
          rows={3}
          className="sm:col-span-full"
          helper="Filled in from the order. You can edit it."
          {...bookingField(formik, "description")}
        />
      </BookingSection>
    </CourierBookingLayout>
  );
};

export default BookOrderOnPathaoModal;

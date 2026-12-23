import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import { SelectField, TextAreaField, TextField } from "../ui";
import CourierBookingLayout, { BookingSection } from "./CourierBookingLayout";
import { bookingField, CourierFormProps } from "./courierBookingHelpers";
import { useBookedOrder } from "./useBookedOrder";

const validationSchema = Yup.object().shape({
  invoice: Yup.string().required("Invoice is required"),
  recipient_name: Yup.string().required("Recipient name is required"),
  recipient_phone: Yup.string()
    .required("Recipient phone is required")
    .matches(/^\d{11}$/, "Phone number must be 11 digits"),
  alternative_phone: Yup.string().matches(/^\d{11}$/, {
    message: "Alternative phone must be 11 digits",
    excludeEmptyString: true,
  }),
  recipient_email: Yup.string().email("Invalid email address").nullable(),
  recipient_address: Yup.string().required("Recipient address is required"),
  cod_amount: Yup.number()
    .typeError("COD amount must be a number")
    .min(0, "COD amount cannot be less than 0")
    .required("COD amount is required"),
  note: Yup.string(),
  item_description: Yup.string(),
  total_lot: Yup.number().typeError("Total lot must be a number").nullable(),
  delivery_type: Yup.number()
    .oneOf([0, 1])
    .required("Delivery type is required"),
});

const BookOrderOnSteadfastModal = ({
  orderDetails,
  handleClose,
  selectedCourier,
}: CourierFormProps) => {
  const finishBooking = useBookedOrder(handleClose);
  const [isBooking, setIsBooking] = useState(false);

  const productSummary = useMemo(() => {
    const totalLot = orderDetails?.products?.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0,
    );
    const description =
      orderDetails?.products
        ?.map(
          (item, index) =>
            `${index + 1}. ${item.name}${item.discountPrice ? ` - ${item.discountPrice}` : ""}`,
        )
        .join("\n") || "";

    return {
      totalLot: totalLot || 0,
      description,
    };
  }, [orderDetails]);

  const formik = useFormik({
    initialValues: {
      invoice: "",
      recipient_name: "",
      recipient_phone: "",
      alternative_phone: "",
      recipient_email: "",
      recipient_address: "",
      cod_amount: 0,
      note: "",
      item_description: "",
      total_lot: 0,
      delivery_type: 0,
    },
    validationSchema,
    onSubmit: async (values) => {
      setIsBooking(true);
      try {
        const payload = {
          invoice: values.invoice,
          recipient_name: values.recipient_name,
          recipient_phone: values.recipient_phone,
          alternative_phone: values.alternative_phone || undefined,
          recipient_email: values.recipient_email || undefined,
          recipient_address: values.recipient_address,
          cod_amount: Number(values.cod_amount),
          note: values.note || undefined,
          item_description: values.item_description || undefined,
          total_lot: values.total_lot ? Number(values.total_lot) : undefined,
          delivery_type: Number(values.delivery_type),
          courierId: selectedCourier._id,
          courierType: selectedCourier.courierType,
          storeId: selectedCourier.storeId,
        };

        const response = await axios.post(
          `${BASE_URL_ADMIN}/couriers/parcel/add-new-on-steadfast`,
          payload,
        );

        toast.success("Order booked successfully");
        await finishBooking(response?.data?.result);
      } catch (error) {
        console.log(error);
        toast.error("Error on booking");
      } finally {
        setIsBooking(false);
      }
    },
  });

  useEffect(() => {
    if (!orderDetails) return;

    formik.setFieldValue("invoice", orderDetails.orderId || "");
    formik.setFieldValue("recipient_name", orderDetails.name || "");
    formik.setFieldValue("recipient_phone", orderDetails.phoneNumber || "");
    formik.setFieldValue(
      "recipient_address",
      orderDetails.deliveryAddress || "",
    );
    formik.setFieldValue("recipient_email", orderDetails.email || "");
    formik.setFieldValue("cod_amount", orderDetails.dueAmount || 0);
    formik.setFieldValue("total_lot", productSummary.totalLot);
    formik.setFieldValue("item_description", productSummary.description);
    formik.setFieldValue("note", orderDetails.notes?.[0]?.message || "");
  }, [orderDetails, productSummary.description, productSummary.totalLot]);

  return (
    <CourierBookingLayout
      orderDetails={orderDetails}
      onSubmit={formik.handleSubmit}
      onClose={handleClose}
      isBooking={isBooking}
      submitLabel="Book on Steadfast"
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
        />
        <TextAreaField
          label="Delivery address"
          required
          rows={3}
          className="sm:col-span-full"
          {...bookingField(formik, "recipient_address")}
        />
        <TextField
          label="Alternative phone"
          inputMode="numeric"
          placeholder="Optional"
          {...bookingField(formik, "alternative_phone")}
        />
        <TextField
          label="Email"
          inputMode="email"
          placeholder="Optional"
          {...bookingField(formik, "recipient_email")}
        />
      </BookingSection>

      <BookingSection title="Parcel">
        <TextField
          label="Amount to collect"
          required
          trailing="৳"
          inputMode="numeric"
          {...bookingField(formik, "cod_amount")}
        />
        <SelectField
          label="Delivery type"
          required
          options={[
            { value: "0", label: "Home delivery" },
            { value: "1", label: "Point delivery or hub pick-up" },
          ]}
          {...bookingField(formik, "delivery_type")}
        />
        <TextField
          label="Quantity"
          inputMode="numeric"
          {...bookingField(formik, "total_lot")}
        />
        <TextField
          label="Invoice or order ID"
          required
          {...bookingField(formik, "invoice")}
        />
        <TextAreaField
          label="Note"
          rows={2}
          className="sm:col-span-full"
          placeholder="Optional"
          {...bookingField(formik, "note")}
        />
        <TextAreaField
          label="Item description"
          rows={3}
          className="sm:col-span-full"
          helper="Filled in from the order. You can edit it."
          {...bookingField(formik, "item_description")}
        />
      </BookingSection>
    </CourierBookingLayout>
  );
};

export default BookOrderOnSteadfastModal;

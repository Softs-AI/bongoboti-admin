import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import { Document, pdf } from "@react-pdf/renderer";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useFormik } from "formik";
import { useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import * as Yup from "yup";
import SinglePage from "../ReusableComponents/PDF/SinglePage";
import { SingleCourier } from "@/services/courierServices";
import {
  BookingFooter,
  Field,
  Section,
  SelectField,
  TextAreaField,
} from "./CourierBookingFields";
import {
  bookingBodyClass,
  bookingFormClass,
} from "./courierBookingStyles";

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
}: {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
  selectedCourier: SingleCourier;
}) => {
  const queryClient = useQueryClient();
  const { userDetails }: ContextDataType = useContext(DataContext);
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
        const blob = await pdf(
          <Document>
            <SinglePage
              orderDetails={response?.data?.result}
              userDetails={userDetails}
            />
          </Document>,
        ).toBlob();

        const url = URL.createObjectURL(blob);
        window.open(url);
        queryClient.invalidateQueries();
        handleClose();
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
    <form
      onSubmit={formik.handleSubmit}
      className={bookingFormClass}
    >
      <div className={bookingBodyClass}>

        <Section title="Recipient">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Invoice / Order ID"
              value={formik.values.invoice}
              onChange={(v) => formik.setFieldValue("invoice", v)}
              error={formik.touched.invoice && formik.errors.invoice}
            />
            <Field
              label="Recipient name"
              value={formik.values.recipient_name}
              onChange={(v) => formik.setFieldValue("recipient_name", v)}
              error={formik.touched.recipient_name && formik.errors.recipient_name}
            />
            <Field
              label="Phone"
              value={formik.values.recipient_phone}
              onChange={(v) => formik.setFieldValue("recipient_phone", v)}
              inputMode="numeric"
              error={formik.touched.recipient_phone && formik.errors.recipient_phone}
            />
            <Field
              label="Alternative phone"
              value={formik.values.alternative_phone}
              onChange={(v) => formik.setFieldValue("alternative_phone", v)}
              inputMode="numeric"
              placeholder="Optional"
              error={formik.touched.alternative_phone && formik.errors.alternative_phone}
            />
            <Field
              label="Email"
              value={formik.values.recipient_email}
              onChange={(v) => formik.setFieldValue("recipient_email", v)}
              placeholder="Optional"
              error={formik.touched.recipient_email && formik.errors.recipient_email}
            />
            <Field
              label="COD amount (৳)"
              value={String(formik.values.cod_amount)}
              onChange={(v) => formik.setFieldValue("cod_amount", v)}
              inputMode="numeric"
              error={formik.touched.cod_amount && formik.errors.cod_amount}
            />
            <div className="sm:col-span-2">
              <TextAreaField
                label="Delivery address"
                value={formik.values.recipient_address}
                onChange={(v) => formik.setFieldValue("recipient_address", v)}
                error={formik.touched.recipient_address && formik.errors.recipient_address}
              />
            </div>
          </div>
        </Section>

        <Section title="Parcel">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Quantity"
              value={String(formik.values.total_lot)}
              onChange={(v) => formik.setFieldValue("total_lot", v)}
              inputMode="numeric"
              error={formik.touched.total_lot && formik.errors.total_lot}
            />
            <SelectField
              label="Delivery type"
              value={String(formik.values.delivery_type)}
              onChange={(v) => formik.setFieldValue("delivery_type", v)}
              options={[
                { value: "0", label: "Home Delivery" },
                { value: "1", label: "Point Delivery / Hub Pick Up" },
              ]}
              error={formik.touched.delivery_type && formik.errors.delivery_type}
            />
            <div className="sm:col-span-2">
              <TextAreaField
                label="Note"
                value={formik.values.note}
                onChange={(v) => formik.setFieldValue("note", v)}
                placeholder="Optional"
              />
            </div>
            <div className="sm:col-span-2">
              <TextAreaField
                label="Item description"
                value={formik.values.item_description}
                onChange={(v) => formik.setFieldValue("item_description", v)}
                helperText="Auto-filled from products. You can edit this."
              />
            </div>
          </div>
        </Section>

      </div>

      <BookingFooter
        onClose={handleClose}
        isBooking={isBooking}
        submitLabel="Book on Steadfast"
      />
    </form>
  );
};

export default BookOrderOnSteadfastModal;

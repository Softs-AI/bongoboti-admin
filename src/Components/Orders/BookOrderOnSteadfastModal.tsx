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
      className="flex min-h-0 flex-1 flex-col"
    >
      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">

        {/* Section: Recipient */}
        <Section title="Recipient Info">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Invoice / Order ID"
              value={formik.values.invoice}
              onChange={(v) => formik.setFieldValue("invoice", v)}
              error={formik.touched.invoice && formik.errors.invoice}
            />
            <Field
              label="Recipient Name"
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
              label="Alternative Phone"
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
              label="COD Amount"
              value={String(formik.values.cod_amount)}
              onChange={(v) => formik.setFieldValue("cod_amount", v)}
              inputMode="numeric"
              error={formik.touched.cod_amount && formik.errors.cod_amount}
            />
            <div className="sm:col-span-2">
              <TextAreaField
                label="Delivery Address"
                value={formik.values.recipient_address}
                onChange={(v) => formik.setFieldValue("recipient_address", v)}
                error={formik.touched.recipient_address && formik.errors.recipient_address}
              />
            </div>
          </div>
        </Section>

        {/* Section: Order Details */}
        <Section title="Order Details">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Total Lot (qty)"
              value={String(formik.values.total_lot)}
              onChange={(v) => formik.setFieldValue("total_lot", v)}
              inputMode="numeric"
              error={formik.touched.total_lot && formik.errors.total_lot}
            />
            <SelectField
              label="Delivery Type"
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
                label="Item Description"
                value={formik.values.item_description}
                onChange={(v) => formik.setFieldValue("item_description", v)}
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
          disabled={isBooking}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {isBooking ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Booking...
            </>
          ) : (
            "Book on Steadfast"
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
  helperText,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | false;
  helperText?: string;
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
    {helperText ? <span className="text-xs text-gray-400">{helperText}</span> : null}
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

export default BookOrderOnSteadfastModal;

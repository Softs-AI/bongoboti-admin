import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { SingleCourier } from "@/services/courierServices";
import { FormikErrors, FormikTouched } from "formik";
import { ChangeEvent, FocusEvent, KeyboardEvent } from "react";

/** What every courier's booking form gets from the "Book courier" dialog. */
export interface CourierFormProps {
  orderDetails?: AdminSingleOrderDetails;
  handleClose: () => void;
  selectedCourier: SingleCourier;
}

interface FormikLike<V> {
  values: V;
  errors: FormikErrors<V>;
  touched: FormikTouched<V>;
  handleChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleBlur: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export const bookingError = <V>(
  formik: Pick<FormikLike<V>, "errors" | "touched">,
  name: keyof V & string,
) => {
  const message = formik.touched[name] ? formik.errors[name] : undefined;
  return message ? String(message) : undefined;
};

/** Ties a text field to formik by name. Values stay strings, as typed. */
export const bookingField = <V>(formik: FormikLike<V>, name: keyof V & string) => ({
  name,
  value: String(formik.values[name] ?? ""),
  onChange: formik.handleChange,
  onBlur: formik.handleBlur,
  error: bookingError(formik, name),
});

const EDIT_KEYS = [
  "ArrowLeft",
  "ArrowRight",
  "Backspace",
  "Delete",
  "Tab",
  // Closes the dialog.
  "Escape",
];

/** Lets only digits, a point and editing keys through. */
export const digitsOnly = (event: KeyboardEvent<HTMLInputElement>) => {
  if (!/[\d.]/.test(event.key) && !EDIT_KEYS.includes(event.key))
    event.preventDefault();
};

export const getBookingErrorMessage = (error: unknown) =>
  (error as { response?: { data?: { message?: string } } })?.response?.data
    ?.message || "Error on booking";

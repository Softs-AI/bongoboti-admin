import { ReactNode } from "react";
import { Button } from "../ui";
import { bookingControlClass, bookingLabelClass } from "./courierBookingStyles";

export const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="py-5">
    <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
    {children}
  </section>
);

export const FieldMessage = ({
  error,
  helperText,
}: {
  error?: string | false;
  helperText?: string;
}) => (
  <>
    {helperText ? (
      <span className="font-normal text-gray-500">{helperText}</span>
    ) : null}
    {error ? <span className="text-red-600">{error}</span> : null}
  </>
);

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | false;
  placeholder?: string;
}

export const Field = ({
  label,
  value,
  onChange,
  error,
  inputMode,
  placeholder,
}: FieldProps & { inputMode?: "text" | "numeric" }) => (
  <label className={bookingLabelClass}>
    <span>{label}</span>
    <input
      value={value}
      inputMode={inputMode}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      onChange={(e) => onChange(e.target.value)}
      className={bookingControlClass(Boolean(error))}
    />
    <FieldMessage error={error} />
  </label>
);

export const TextAreaField = ({
  label,
  value,
  onChange,
  error,
  helperText,
  placeholder,
}: FieldProps & { helperText?: string }) => (
  <label className={bookingLabelClass}>
    <span>{label}</span>
    <textarea
      value={value}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      onChange={(e) => onChange(e.target.value)}
      rows={3}
      className={bookingControlClass(Boolean(error), "py-2")}
    />
    <FieldMessage error={error} helperText={helperText} />
  </label>
);

export const SelectField = ({
  label,
  value,
  onChange,
  options,
  error,
  disabled,
}: Omit<FieldProps, "placeholder"> & {
  options: { value: string; label: string }[];
  disabled?: boolean;
}) => (
  <label className={bookingLabelClass}>
    <span>{label}</span>
    <select
      value={value}
      disabled={disabled}
      aria-invalid={Boolean(error)}
      onChange={(e) => onChange(e.target.value)}
      className={bookingControlClass(Boolean(error))}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <FieldMessage error={error} />
  </label>
);

/** Close and submit, always visible under the scrolling form. */
export const BookingFooter = ({
  onClose,
  isBooking,
  disabled,
  submitLabel,
}: {
  onClose: () => void;
  isBooking: boolean;
  disabled?: boolean;
  submitLabel: string;
}) => (
  <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-5 py-3">
    <Button onClick={onClose} disabled={isBooking}>
      Close
    </Button>
    <Button
      type="submit"
      variant="primary"
      loading={isBooking}
      disabled={disabled}
    >
      {isBooking ? "Booking..." : submitLabel}
    </Button>
  </footer>
);

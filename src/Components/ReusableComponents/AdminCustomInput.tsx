import { SeoFieldKind } from "@/utils/seoGuidelines";
import { ReactNode } from "react";
import { FiAlertCircle } from "react-icons/fi";
import SeoFieldMeter from "./SeoFieldMeter";
import {
  fieldErrorClass,
  fieldHelperClass,
  fieldLabelClass,
  fieldWrapperClass,
  getFieldClass,
} from "./formFieldStyles";

interface Props {
  label?: string;
  name: string;
  type: string;
  handleChange: (e: any) => void;
  handleBlur: (e: any) => void;
  value?: string | number;
  placeHolder?: string;
  isRequired?: boolean;
  isTouched?: boolean;
  error?: string;
  /** Small hint rendered under the field. */
  helperText?: string;
  /** Static adornment inside the field, e.g. "৳". */
  prefix?: ReactNode;
  /** Static adornment at the end of the field, e.g. "%". */
  suffix?: ReactNode;
  disabled?: boolean;
  /** Renders SEO length feedback under the field. */
  seoKind?: SeoFieldKind;
  /** Adds the word count to the SEO meter. */
  seoWordCount?: boolean;
}

const AdminCustomInput = ({
  label,
  name,
  type,
  handleChange,
  handleBlur,
  value,
  placeHolder,
  isRequired,
  isTouched,
  error,
  helperText,
  prefix,
  suffix,
  disabled,
  seoKind,
  seoWordCount,
}: Props) => {
  const showError = Boolean(isTouched && error);

  return (
    <div className={fieldWrapperClass}>
      {label ? (
        <label htmlFor={name} className={fieldLabelClass}>
          {label}
          {isRequired ? <span className="text-red-600">*</span> : null}
        </label>
      ) : null}

      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-gray-500">
            {prefix}
          </span>
        ) : null}

        <input
          id={name}
          placeholder={placeHolder}
          className={getFieldClass(
            showError,
            `${prefix ? "pl-7" : "pl-3"} ${suffix ? "pr-8" : "pr-3"}`
          )}
          type={type}
          name={name}
          onChange={handleChange}
          onBlur={handleBlur}
          value={value}
          disabled={disabled}
          aria-required={isRequired || undefined}
          aria-invalid={showError || undefined}
          aria-describedby={
            showError || helperText ? `${name}-message` : undefined
          }
        />

        {suffix ? (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-gray-500">
            {suffix}
          </span>
        ) : null}
      </div>

      {seoKind ? (
        <SeoFieldMeter
          kind={seoKind}
          value={String(value ?? "")}
          showWordCount={seoWordCount}
        />
      ) : null}

      {showError ? (
        <p id={`${name}-message`} className={fieldErrorClass}>
          <FiAlertCircle aria-hidden className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : helperText ? (
        <p id={`${name}-message`} className={fieldHelperClass}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
};

export default AdminCustomInput;

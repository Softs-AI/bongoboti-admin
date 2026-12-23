import { Option } from "@/Components/utils/filterOptionData";
import { FiAlertCircle, FiChevronDown } from "react-icons/fi";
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
  handleChange: (e: any) => void;
  handleBlur: (e: any) => void;
  value?: string;
  options?: Option[];
  placeHolder?: string;
  isRequired?: boolean;
  isTouched?: boolean;
  error?: string;
  /** Small hint rendered under the field. */
  helperText?: string;
  disabled?: boolean;
}

const AdminCustomDropdown = ({
  label,
  name,
  handleChange,
  handleBlur,
  value,
  options,
  placeHolder,
  isRequired,
  isTouched,
  error,
  helperText,
  disabled,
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
        <select
          id={name}
          className={getFieldClass(
            showError,
            `cursor-pointer appearance-none pr-9 pl-3 ${
              value ? "" : "text-gray-500"
            }`
          )}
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
        >
          <option value="" disabled label={placeHolder} />
          {options?.map((option: Option) => (
            <option
              key={option.value}
              value={option.value}
              label={option.label}
              className="text-gray-900"
            />
          ))}
        </select>

        <FiChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-400"
        />
      </div>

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

export default AdminCustomDropdown;
